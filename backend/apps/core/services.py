import json
import logging
import os
import subprocess
import tempfile
from datetime import datetime
from io import BytesIO
from django.core.mail import EmailMultiAlternatives
from django.core.cache import cache
from django.template.loader import render_to_string
from django.conf import settings
from django.utils import timezone
from .models import AuditLog, BackupLog

logger = logging.getLogger(__name__)


class EmailService:
    @staticmethod
    def send_templated_email(subject, template_name, context, to_emails, from_email=None):
        if isinstance(to_emails, str):
            to_emails = [to_emails]
        html_content = render_to_string(template_name, context)
        text_content = render_to_string(template_name.replace(".html", ".txt"), context)

        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=from_email or settings.DEFAULT_FROM_EMAIL,
            to=to_emails,
        )
        msg.attach_alternative(html_content, "text/html")
        return msg.send()

    @staticmethod
    def send_bulk(subject, template_name, context_list, from_email=None):
        sent_count = 0
        for ctx in context_list:
            try:
                EmailService.send_templated_email(
                    subject=subject,
                    template_name=template_name,
                    context=ctx,
                    to_emails=ctx["email"],
                    from_email=from_email,
                )
                sent_count += 1
            except Exception as e:
                logger.error(f"Failed to send email to {ctx.get('email')}: {e}")
        return sent_count


class SMSService:
    API_URL = "https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json"

    @staticmethod
    def send_sms(to_number, message):
        account_sid = getattr(settings, "TWILIO_ACCOUNT_SID", None)
        auth_token = getattr(settings, "TWILIO_AUTH_TOKEN", None)
        from_number = getattr(settings, "TWILIO_FROM_NUMBER", None)

        if not all([account_sid, auth_token, from_number]):
            logger.warning("SMS not configured. Skipping SMS send.")
            return None

        try:
            from twilio.rest import Client
            client = Client(account_sid, auth_token)
            msg = client.messages.create(
                body=message,
                from_=from_number,
                to=to_number,
            )
            return msg.sid
        except Exception as e:
            logger.error(f"Failed to send SMS to {to_number}: {e}")
            return None


class WhatsAppService:
    @staticmethod
    def send_message(to_number, message):
        phone_number_id = getattr(settings, "WHATSAPP_PHONE_NUMBER_ID", None)
        token = getattr(settings, "WHATSAPP_API_TOKEN", None)

        if not all([phone_number_id, token]):
            logger.warning("WhatsApp not configured. Skipping message.")
            return None

        import requests
        url = f"https://graph.facebook.com/v18.0/{phone_number_id}/messages"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }
        payload = {
            "messaging_product": "whatsapp",
            "to": to_number,
            "type": "text",
            "text": {"body": message},
        }
        try:
            resp = requests.post(url, json=payload, headers=headers, timeout=10)
            resp.raise_for_status()
            return resp.json()
        except Exception as e:
            logger.error(f"Failed to send WhatsApp message to {to_number}: {e}")
            return None


class CacheService:
    @staticmethod
    def get_or_set(key, default, timeout=300):
        value = cache.get(key)
        if value is None:
            value = default() if callable(default) else default
            cache.set(key, value, timeout)
        return value

    @staticmethod
    def get(key):
        return cache.get(key)

    @staticmethod
    def set(key, value, timeout=300):
        cache.set(key, value, timeout)

    @staticmethod
    def delete(key):
        cache.delete(key)

    @staticmethod
    def delete_pattern(pattern):
        keys = cache.keys(pattern)
        if keys:
            cache.delete_many(keys)

    @staticmethod
    def increment(key, delta=1):
        return cache.incr(key, delta) if cache.get(key) is not None else cache.set(key, delta)


class FileUploadService:
    @staticmethod
    def upload_to_cloudinary(file_obj, folder="uploads", public_id=None):
        import cloudinary.uploader
        options = {"folder": folder}
        if public_id:
            options["public_id"] = public_id
        result = cloudinary.uploader.upload(file_obj, **options)
        return result.get("secure_url")

    @staticmethod
    def upload_to_s3(file_obj, key_prefix="uploads"):
        import boto3
        s3_client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION_NAME,
        )
        key = f"{key_prefix}/{datetime.now().strftime('%Y/%m/%d')}/{file_obj.name}"
        s3_client.upload_fileobj(file_obj, settings.AWS_STORAGE_BUCKET_NAME, key)
        return f"https://{settings.AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com/{key}"


class AuditService:
    @staticmethod
    def log_action(user, action, model_name, object_id="", changes=None, request=None):
        AuditLog.objects.create(
            user=user,
            action=action,
            model_name=model_name,
            object_id=str(object_id) if object_id else "",
            changes=changes or {},
            ip_address=AuditService._get_client_ip(request) if request else None,
            user_agent={"raw": request.META.get("HTTP_USER_AGENT", "")} if request else {},
        )

    @staticmethod
    def _get_client_ip(request):
        x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
        if x_forwarded_for:
            return x_forwarded_for.split(",")[0].strip()
        return request.META.get("REMOTE_ADDR")


class BackupService:
    @staticmethod
    def create_database_backup():
        log_entry = BackupLog.objects.create(
            filename=f"backup_{timezone.now().strftime('%Y%m%d_%H%M%S')}.sql",
            status="running",
            started_at=timezone.now(),
        )
        try:
            db_settings = settings.DATABASES["default"]
            engine = db_settings["ENGINE"]

            if "postgresql" in engine:
                output = BackupService._backup_postgres(db_settings)
            elif "mysql" in engine:
                output = BackupService._backup_mysql(db_settings)
            elif "sqlite" in engine:
                output = BackupService._backup_sqlite(db_settings)
            else:
                raise ValueError(f"Unsupported database engine: {engine}")

            log_entry.size = len(output)
            log_entry.completed_at = timezone.now()
            log_entry.status = "completed"
            log_entry.save()

            s3_url = FileUploadService.upload_to_s3(
                BytesIO(output), key_prefix="backups"
            )
            logger.info(f"Backup uploaded to {s3_url}")
            return log_entry

        except Exception as e:
            log_entry.status = "failed"
            log_entry.error_message = str(e)
            log_entry.completed_at = timezone.now()
            log_entry.save()
            logger.exception("Database backup failed")
            return log_entry

    @staticmethod
    def _backup_postgres(db_settings):
        env = os.environ.copy()
        env["PGPASSWORD"] = db_settings["PASSWORD"]
        args = [
            "pg_dump",
            "-h", db_settings.get("HOST", "localhost"),
            "-p", str(db_settings.get("PORT", 5432)),
            "-U", db_settings.get("USER", ""),
            "-d", db_settings.get("NAME", ""),
            "--no-owner",
            "--no-acl",
        ]
        result = subprocess.run(args, env=env, capture_output=True, timeout=300)
        result.check_returncode()
        return result.stdout

    @staticmethod
    def _backup_mysql(db_settings):
        args = [
            "mysqldump",
            "-h", db_settings.get("HOST", "localhost"),
            "-P", str(db_settings.get("PORT", 3306)),
            "-u", db_settings.get("USER", ""),
            f"-p{db_settings['PASSWORD']}",
            db_settings.get("NAME", ""),
        ]
        result = subprocess.run(args, capture_output=True, timeout=300)
        result.check_returncode()
        return result.stdout

    @staticmethod
    def _backup_sqlite(db_settings):
        import shutil
        db_path = db_settings["NAME"]
        if not os.path.exists(db_path):
            raise FileNotFoundError(f"SQLite database not found: {db_path}")
        with open(db_path, "rb") as f:
            return f.read()
