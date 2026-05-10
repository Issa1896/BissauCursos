-- =============================================================================
-- BissauCursos - Seed Data Script
-- =============================================================================
-- This seeds the database with initial reference data
-- Run after migrations: psql -U bissaucursos -d bissaucursos -f seed_data.sql

BEGIN;

-- =============================================================================
-- Gamification: Levels (10 levels)
-- =============================================================================
INSERT INTO gamification_level (number, title, min_xp, badge_color, benefits, created_at) VALUES
(1,  'Iniciante',    0,     '#94a3b8', '{"unlock": ["course_basico"]}', NOW()),
(2,  'Aprendiz',     100,   '#6b7280', '{"unlock": ["forum_acesso"]}', NOW()),
(3,  'Estudante',    300,   '#d97706', '{"unlock": ["certificado_basico"]}', NOW()),
(4,  'Dedicado',     600,   '#2563eb', '{"unlock": ["download_materiais"]}', NOW()),
(5,  'Falante',      1000,  '#059669', '{"unlock": ["quiz_avancado"]}', NOW()),
(6,  'Fluente',      2000,  '#7c3aed', '{"unlock": ["curso_intermediario"]}', NOW()),
(7,  'Mestre',       3500,  '#db2777', '{"unlock": ["mentoria"]}', NOW()),
(8,  'Especialista', 5000,  '#dc2626', '{"unlock": ["criar_topico_forum"]}', NOW()),
(9,  'Professor',    7500,  '#ca8a04', '{"unlock": ["avaliar_exercicios"]}', NOW()),
(10, 'Sábio',        10000, '#eab308', '{"unlock": ["certificado_especial", "modo_revisor"]}', NOW());

-- =============================================================================
-- Gamification: Achievements
-- =============================================================================
INSERT INTO gamification_achievement (code, title, description, category, xp_reward, criteria, is_hidden, "order", created_at) VALUES
('first_lesson',      'Primeira Aula',      'Complete sua primeira aula',            'lessons',    20,  '{"type": "lesson_count", "count": 1}', false, 1, NOW()),
('ten_lessons',       'Dedicado aos Estudos','Complete 10 aulas',                    'lessons',    50,  '{"type": "lesson_count", "count": 10}', false, 2, NOW()),
('fifty_lessons',     'Viciado em Aprender', 'Complete 50 aulas',                    'lessons',    100, '{"type": "lesson_count", "count": 50}', false, 3, NOW()),
('first_course',      'Primeiro Curso',     'Complete seu primeiro curso',           'completion', 100, '{"type": "course_count", "count": 1}', false, 4, NOW()),
('five_courses',      'Poliglota',          'Complete 5 cursos',                     'completion', 200, '{"type": "course_count", "count": 5}', false, 5, NOW()),
('seven_day_streak',  'Uma Semana',         'Mantenha streak por 7 dias',            'streak',     50,  '{"type": "streak_days", "count": 7}', false, 6, NOW()),
('thirty_day_streak', 'Mês Dedicado',       'Mantenha streak por 30 dias',           'streak',     200, '{"type": "streak_days", "count": 30}', false, 7, NOW()),
('social_butterfly',  'Borboleta Social',   'Compartilhe seu progresso',             'social',     30,  '{"type": "share_count", "count": 1}', false, 8, NOW()),
('quiz_master',       'Mestre do Quiz',     'Tire 100% em 5 quizzes',                'quiz',       150, '{"type": "quiz_perfect", "count": 5}', false, 9, NOW()),
('first_review',      'Primeira Avaliação', 'Deixe sua primeira avaliação',          'community',  15,  '{"type": "review_count", "count": 1}', false, 10, NOW()),
('helper',            'Ajudante',           'Responda uma dúvida no fórum',          'community',  30,  '{"type": "forum_answer", "count": 1}', false, 11, NOW()),
('early_bird',        'Madrugador',         'Estude antes das 6h da manhã',          'lessons',    20,  '{"type": "early_bird", "count": 1}', true, 12, NOW()),
('night_owl',         'Coruja Noturna',     'Estude depois da meia-noite',           'lessons',    20,  '{"type": "night_owl", "count": 1}', true, 13, NOW()),
('xp_collector_1000', 'Colecionador de XP', 'Acumule 1000 pontos de XP',            'lessons',    50,  '{"type": "xp_total", "count": 1000}', false, 14, NOW()),
('xp_collector_5000', 'Mestre do XP',       'Acumule 5000 pontos de XP',            'lessons',    200, '{"type": "xp_total", "count": 5000}', false, 15, NOW()),
('certificate_first', 'Primeiro Certificado','Gere seu primeiro certificado',        'completion', 50,  '{"type": "certificate_count", "count": 1}', false, 16, NOW()),
('referral_first',    'Embaixador',         'Indique seu primeiro amigo',            'community',  50,  '{"type": "referral_count", "count": 1}', false, 17, NOW()),
('top_ten_weekly',    'Top 10 Semanal',     'Fique entre os top 10 do ranking semanal','lessons', 100, '{"type": "weekly_rank", "count": 10}', false, 18, NOW());

-- =============================================================================
-- Site Settings
-- =============================================================================
INSERT INTO core_sitesetting ("key", value, description, is_public, created_at) VALUES
('site_name',             '"BissauCursos"',                         'Nome do site',                true,  NOW()),
('site_description',      '"Plataforma de ensino da língua guineense (Crioulo Guineense)"', 'Descrição', true, NOW()),
('site_logo',             '"/logo.svg"',                            'URL do logo',                 true,  NOW()),
('site_favicon',          '"/favicon.ico"',                         'Favicon',                     true,  NOW()),
('contact_email',         '"contato@bissaucursos.com"',             'Email de contato',            true,  NOW()),
('contact_phone',         '"+245 96 000 0000"',                     'Telefone de contato',         true,  NOW()),
('whatsapp_number',       '"+245966000000"',                        'Número WhatsApp',             true,  NOW()),
('address',               '"Bissau, Guiné-Bissau"',                 'Endereço',                    true,  NOW()),
('social_facebook',       '"https://facebook.com/bissaucursos"',    'Facebook',                    true,  NOW()),
('social_instagram',      '"https://instagram.com/bissaucursos"',   'Instagram',                   true,  NOW()),
('social_youtube',        '"https://youtube.com/@bissaucursos"',    'YouTube',                     true,  NOW()),
('maintenance_mode',      'false',                                  'Modo de manutenção',          false, NOW()),
('enable_registration',   'true',                                   'Permitir novos registros',    false, NOW()),
('default_language',      '"pt"',                                   'Idioma padrão',               true,  NOW()),
('currency',              '"BRL"',                                  'Moeda padrão',                true,  NOW()),
('commission_rate',       '20',                                     'Taxa de comissão afiliados (%)', false, NOW()),
('min_withdrawal',        '50',                                     'Valor mínimo para saque',     false, NOW()),
('xp_lesson_complete',    '10',                                     'XP por aula completa',        false, NOW()),
('xp_course_complete',    '50',                                     'XP por curso completo',       false, NOW()),
('xp_review',             '15',                                     'XP por avaliação',            false, NOW()),
('xp_streak_bonus',       '5',                                      'XP bônus por streak',         false, NOW()),
('trial_days',            '7',                                      'Dias de teste grátis',        false, NOW());

-- =============================================================================
-- FAQ Categories
-- =============================================================================
INSERT INTO support_faqcategory (name, slug, icon, "order", created_at) VALUES
('Geral',         'geral',         'HelpCircle', 1, NOW()),
('Cursos',        'cursos',        'BookOpen',   2, NOW()),
('Pagamentos',    'pagamentos',    'CreditCard', 3, NOW()),
('Certificados',  'certificados',  'Award',      4, NOW()),
('Assinaturas',   'assinaturas',   'RefreshCw',  5, NOW()),
('Técnico',       'tecnico',       'Monitor',    6, NOW()),
('Afiliados',     'afiliados',     'Users',      7, NOW());

-- =============================================================================
-- FAQ Items
-- =============================================================================
INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'O que é o BissauCursos?',
'BissauCursos é uma plataforma online dedicada ao ensino da língua guineense (Crioulo Guineense). Oferecemos cursos completos com professores nativos, certificados reconhecidos e uma metodologia moderna e interativa.',
1, true, NOW() FROM support_faqcategory c WHERE c.slug = 'geral';

INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'Preciso de algum conhecimento prévio?',
'Não! Nossos cursos são projetados para todos os níveis, desde iniciantes absolutos até alunos avançados que desejam aperfeiçoar seu kriol.',
2, true, NOW() FROM support_faqcategory c WHERE c.slug = 'geral';

INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'Quanto tempo leva para aprender kriol?',
'O tempo varia de acordo com sua dedicação. Com nossa metodologia, alunos que estudam 30 minutos por dia geralmente conseguem manter conversas básicas em 3 meses.',
3, true, NOW() FROM support_faqcategory c WHERE c.slug = 'geral';

INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'Como funciona a assinatura?',
'Com a assinatura mensal você tem acesso ilimitado a todos os cursos da plataforma. Pode cancelar quando quiser, sem multa ou fidelidade.',
1, true, NOW() FROM support_faqcategory c WHERE c.slug = 'assinaturas';

INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'Quais formas de pagamento são aceitas?',
'Aceitamos cartões de crédito (Visa, Mastercard, Amex), PayPal e Mercado Pago. Todas as transações são processadas de forma segura.',
1, true, NOW() FROM support_faqcategory c WHERE c.slug = 'pagamentos';

INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'Como recebo meu certificado?',
'Ao completar um curso com aproveitamento mínimo de 70%, seu certificado é gerado automaticamente em PDF com código único de verificação.',
1, true, NOW() FROM support_faqcategory c WHERE c.slug = 'certificados';

INSERT INTO support_faq (category_id, question, answer, "order", is_published, created_at)
SELECT c.id, 'O certificado é reconhecido?',
'Sim! Nosso certificado possui código único de verificação que pode ser validado publicamente em nosso site, garantindo sua autenticidade.',
2, true, NOW() FROM support_faqcategory c WHERE c.slug = 'certificados';

COMMIT;
