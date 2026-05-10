from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.translation import gettext_lazy as _



class Level(models.Model):
    number = models.PositiveIntegerField(unique=True, verbose_name=_("Nível"))
    title = models.CharField(max_length=100, verbose_name=_("Título"))
    min_xp = models.PositiveIntegerField(default=0, verbose_name=_("XP mínimo"))
    badge_icon = models.ImageField(upload_to="gamification/badges/", blank=True, null=True, verbose_name=_("Ícone de medalha"))
    badge_color = models.CharField(max_length=7, default="#006b3e", verbose_name=_("Cor da medalha"))
    benefits = models.JSONField(default=list, blank=True, verbose_name=_("Benefícios"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Nível")
        verbose_name_plural = _("Níveis")
        ordering = ["number"]

    def __str__(self) -> str:
        return f"Nível {self.number} — {self.title}"


class Achievement(models.Model):
    class Category(models.TextChoices):
        LESSONS = "lessons", _("Aulas")
        COMPLETION = "completion", _("Conclusão")
        STREAK = "streak", _("Sequência")
        SOCIAL = "social", _("Social")
        QUIZ = "quiz", _("Questionário")
        COMMUNITY = "community", _("Comunidade")

    code = models.SlugField(max_length=100, unique=True, verbose_name=_("Código"))
    title = models.CharField(max_length=255, verbose_name=_("Título"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    badge_icon = models.ImageField(upload_to="gamification/badges/", blank=True, null=True, verbose_name=_("Ícone da medalha"))
    category = models.CharField(
        max_length=20, choices=Category.choices, default=Category.LESSONS, verbose_name=_("Categoria"),
    )
    xp_reward = models.PositiveIntegerField(default=0, verbose_name=_("Recompensa XP"))
    points_reward = models.PositiveIntegerField(default=0, verbose_name=_("Recompensa em pontos"))
    criteria = models.JSONField(default=dict, blank=True, verbose_name=_("Critérios"))
    is_hidden = models.BooleanField(default=False, verbose_name=_("Secreto"))
    is_active = models.BooleanField(default=True, verbose_name=_("Activo"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Conquista")
        verbose_name_plural = _("Conquistas")
        ordering = ["order", "title"]

    def __str__(self) -> str:
        return self.title


class UserAchievement(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="achievements",
        verbose_name=_("Utilizador"),
    )
    achievement = models.ForeignKey(
        Achievement,
        on_delete=models.CASCADE,
        related_name="user_achievements",
        verbose_name=_("Conquista"),
    )
    unlocked_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Desbloqueado em"))
    progress_percentage = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
        verbose_name=_("Percentagem de progresso"),
    )
    progress_data = models.JSONField(default=dict, blank=True, verbose_name=_("Dados de progresso"))
    is_notified = models.BooleanField(default=False, verbose_name=_("Notificado"))

    class Meta:
        verbose_name = _("Conquista do Utilizador")
        verbose_name_plural = _("Conquistas dos Utilizadores")
        unique_together = [["user", "achievement"]]
        ordering = ["-unlocked_at"]
        indexes = [
            models.Index(fields=["user", "-unlocked_at"]),
            models.Index(fields=["achievement"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.full_name} → {self.achievement.title}"


class XpTransaction(models.Model):
    class TransactionType(models.TextChoices):
        EARNED = "earned", _("Ganho")
        SPENT = "spent", _("Gasto")

    class Source(models.TextChoices):
        LESSON_COMPLETED = "lesson_completed", _("Aula concluída")
        COURSE_COMPLETED = "course_completed", _("Curso concluído")
        LOGIN_STREAK = "login_streak", _("Sequência de login")
        QUIZ = "quiz", _("Questionário")
        ACHIEVEMENT = "achievement", _("Conquista")
        REVIEW = "review", _("Avaliação")
        COMMUNITY = "community", _("Comunidade")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="xp_transactions",
        verbose_name=_("Utilizador"),
    )
    amount = models.IntegerField(verbose_name=_("Quantidade"))
    balance_after = models.IntegerField(verbose_name=_("Saldo após"))
    transaction_type = models.CharField(
        max_length=10, choices=TransactionType.choices, default=TransactionType.EARNED,
        verbose_name=_("Tipo de transacção"),
    )
    source = models.CharField(
        max_length=30, choices=Source.choices, default=Source.LESSON_COMPLETED,
        verbose_name=_("Fonte"),
    )
    description = models.CharField(max_length=255, blank=True, default="", verbose_name=_("Descrição"))
    reference_id = models.CharField(
        max_length=100, blank=True, default="", db_index=True, verbose_name=_("ID de referência"),
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Transacção XP")
        verbose_name_plural = _("Transacções XP")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"]),
            models.Index(fields=["user", "source"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.full_name} {self.transaction_type} {self.amount} XP ({self.source})"


class Streak(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="streak",
        verbose_name=_("Utilizador"),
    )
    current_streak = models.PositiveIntegerField(default=0, verbose_name=_("Sequência actual"))
    longest_streak = models.PositiveIntegerField(default=0, verbose_name=_("Maior sequência"))
    last_activity_date = models.DateField(null=True, blank=True, verbose_name=_("Última data de actividade"))
    streak_freeze = models.PositiveIntegerField(default=0, verbose_name=_("Congelamentos disponíveis"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))

    class Meta:
        verbose_name = _("Sequência")
        verbose_name_plural = _("Sequências")

    def __str__(self) -> str:
        return f"{self.user.full_name} — {self.current_streak} dias"


class DailyGoal(models.Model):
    class GoalType(models.TextChoices):
        LESSONS = "lessons", _("Aulas")
        MINUTES = "minutes", _("Minutos")
        XP = "xp", _("XP")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="daily_goals",
        verbose_name=_("Utilizador"),
    )
    date = models.DateField(verbose_name=_("Data"))
    goal_type = models.CharField(max_length=10, choices=GoalType.choices, verbose_name=_("Tipo de meta"))
    target_value = models.PositiveIntegerField(verbose_name=_("Valor alvo"))
    current_value = models.PositiveIntegerField(default=0, verbose_name=_("Valor actual"))
    is_completed = models.BooleanField(default=False, verbose_name=_("Concluído"))
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Concluído em"))

    class Meta:
        verbose_name = _("Meta Diária")
        verbose_name_plural = _("Metas Diárias")
        unique_together = [["user", "date", "goal_type"]]
        ordering = ["-date", "goal_type"]
        indexes = [
            models.Index(fields=["user", "date"]),
            models.Index(fields=["user", "is_completed"]),
        ]

    def __str__(self) -> str:
        status = "✓" if self.is_completed else "○"
        return f"{status} {self.user.full_name} — {self.goal_type} ({self.current_value}/{self.target_value})"


class LeaderboardEntry(models.Model):
    class LeaderboardType(models.TextChoices):
        WEEKLY = "weekly", _("Semanal")
        MONTHLY = "monthly", _("Mensal")
        ALL_TIME = "all_time", _("Todos os tempos")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="leaderboard_entries",
        verbose_name=_("Utilizador"),
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="leaderboard_entries",
        verbose_name=_("Curso"),
    )
    leaderboard_type = models.CharField(
        max_length=10, choices=LeaderboardType.choices, verbose_name=_("Tipo de leaderboard"),
    )
    score = models.PositiveIntegerField(default=0, verbose_name=_("Pontuação"))
    rank = models.PositiveIntegerField(default=0, verbose_name=_("Classificação"))
    week_start = models.DateField(null=True, blank=True, verbose_name=_("Início da semana"))
    month = models.CharField(max_length=7, blank=True, default="", verbose_name=_("Mês (YYYY-MM)"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))

    class Meta:
        verbose_name = _("Entrada no Leaderboard")
        verbose_name_plural = _("Entradas no Leaderboard")
        ordering = ["leaderboard_type", "rank"]
        indexes = [
            models.Index(fields=["leaderboard_type", "-score"]),
            models.Index(fields=["leaderboard_type", "rank"]),
            models.Index(fields=["user", "leaderboard_type"]),
            models.Index(fields=["course", "leaderboard_type"]),
        ]

    def __str__(self) -> str:
        return f"#{self.rank} {self.user.full_name} — {self.score} XP ({self.leaderboard_type})"


class RankingHistory(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ranking_history",
        verbose_name=_("Utilizador"),
    )
    score = models.PositiveIntegerField(default=0, verbose_name=_("Pontuação"))
    rank = models.PositiveIntegerField(default=0, verbose_name=_("Classificação"))
    period_start = models.DateField(verbose_name=_("Início do período"))
    period_end = models.DateField(verbose_name=_("Fim do período"))
    leaderboard_type = models.CharField(
        max_length=10, verbose_name=_("Tipo de leaderboard"),
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Histórico de Classificação")
        verbose_name_plural = _("Históricos de Classificação")
        ordering = ["-period_start", "rank"]
        indexes = [
            models.Index(fields=["user", "-period_start"]),
            models.Index(fields=["leaderboard_type", "-period_start"]),
        ]

    def __str__(self) -> str:
        return f"#{self.rank} {self.user.full_name} — {self.score} XP ({self.period_start} a {self.period_end})"
