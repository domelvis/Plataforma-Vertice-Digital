"""Dados de demonstração — idempotente (pode rodar várias vezes). NUNCA usar em produção."""

import os
from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import Role, User
from apps.ai.models import KnowledgeDocument
from apps.ai.services import index_document
from apps.blog.models import Post, PostStatus
from apps.content.models import Page
from apps.customers.models import Company, Customer
from apps.leads.models import Lead, LeadStatus
from apps.leads.services import compute_score
from apps.portfolio.models import CaseStudy, Technology
from apps.projects.models import Project, Proposal, Task
from apps.services_catalog.models import Category, Service

DEMO_PASSWORD = os.environ.get("DEMO_PASSWORD", "Vertice@2026!")

CATEGORIES = [
    ("Engenharia de Software", "engenharia", 1),
    ("Dados e Inteligência Artificial", "dados-ia", 2),
    ("Cloud e DevOps", "cloud-devops", 3),
]

SERVICES = [
    ("engenharia", "Plataformas Web Sob Medida", "plataformas-web", "Aplicações web escaláveis, do MVP à produção.", "cpu",
     ["Arquitetura modular", "APIs REST documentadas", "Testes automatizados"]),
    ("engenharia", "Aplicativos Mobile", "aplicativos-mobile", "Apps nativos e multiplataforma com UX refinada.", "smartphone",
     ["Flutter e Kotlin", "Offline-first", "Publicação nas lojas"]),
    ("engenharia", "Integrações e APIs", "integracoes-apis", "Conecte ERPs, CRMs, WhatsApp e pagamentos com segurança.", "plug",
     ["Webhooks idempotentes", "Filas e retentativas", "Observabilidade"]),
    ("dados-ia", "IA Generativa e Agentes", "ia-generativa", "Assistentes, RAG e agentes que automatizam processos reais.", "sparkles",
     ["RAG com pgvector", "Multi-provedor de LLM", "Avaliação e guardrails"]),
    ("dados-ia", "Engenharia e Ciência de Dados", "dados", "Pipelines, dashboards e modelos preditivos orientados a negócio.", "bar-chart-3",
     ["ETL confiável", "Modelos de ML", "BI executivo"]),
    ("cloud-devops", "Cloud, Containers e CI/CD", "cloud-cicd", "Infraestrutura como código, deploy contínuo e custo sob controle.", "cloud",
     ["Docker e Kubernetes", "Pipelines GitHub Actions", "FinOps"]),
]

TECHS = ["Python", "Django", "Next.js", "TypeScript", "PostgreSQL", "Redis", "Docker", "pgvector", "Flask", "AWS"]

CASES = [
    ("Logística inteligente em tempo real", "logistica-tempo-real", "TransLog Brasil", "Logística",
     "Roteirização com dados em tempo real reduziu custos de frota.",
     "Entregas atrasadas e custo de combustível crescente.", "Plataforma de roteirização com filas e painel operacional.",
     [{"label": "Redução de custo", "value": "-23%"}, {"label": "Entregas no prazo", "value": "97%"}],
     ["Python", "Django", "PostgreSQL", "Redis"], "cyan", True),
    ("Assistente de IA para atendimento", "assistente-ia-atendimento", "FinNova", "Fintech",
     "RAG sobre a base de conhecimento resolveu 62% dos chamados sem humano.",
     "Fila de suporte saturada e respostas inconsistentes.", "Assistente com RAG (pgvector) e escalonamento para humanos.",
     [{"label": "Resolução automática", "value": "62%"}, {"label": "Tempo médio de resposta", "value": "-70%"}],
     ["Python", "pgvector", "Next.js", "Flask"], "blue", True),
    ("Portal do cliente white-label", "portal-cliente", "Orbita Engenharia", "Engenharia",
     "Portal com acompanhamento de obras, documentos e aprovações.",
     "Informações espalhadas em e-mails e planilhas.", "Portal web com permissões por papel e trilha de auditoria.",
     [{"label": "Chamados de status", "value": "-48%"}, {"label": "NPS", "value": "+31"}],
     ["Next.js", "TypeScript", "Django", "Docker"], "cyan", False),
]

POSTS = [
    ("RAG na prática: do PDF ao assistente com pgvector", "rag-na-pratica",
     "Como estruturar chunking, embeddings e avaliação sem complexidade desnecessária.",
     "## Por que RAG?\n\nModelos de linguagem não conhecem os dados da sua empresa. **RAG** (Retrieval-Augmented Generation) "
     "recupera trechos relevantes e os entrega ao modelo como contexto.\n\n## Arquitetura mínima\n\n1. Dividir documentos em chunks.\n"
     "2. Gerar embeddings.\n3. Armazenar no PostgreSQL com `pgvector`.\n4. Buscar por similaridade de cosseno.\n\n"
     "## Quando NÃO usar\n\nSe a base cabe em poucas páginas, um prompt direto pode bastar.", ["IA", "RAG", "PostgreSQL"]),
    ("Monólito modular vs. microsserviços: como decidir", "monolito-modular-vs-microsservicos",
     "Comece simples. Separe serviços só quando houver uma razão operacional concreta.",
     "## Comece pelo monólito modular\n\nFronteiras claras entre módulos dão 80% do benefício com 20% da complexidade.\n\n"
     "## Quando extrair um serviço\n\n- Escala independente\n- Ciclo de deploy próprio\n- Isolamento de falhas", ["Arquitetura"]),
    ("Segurança de APIs: checklist para o primeiro deploy", "seguranca-apis-checklist",
     "JWT, rate limiting, validação e segredos — o essencial antes de ir para produção.",
     "## Checklist\n\n- Validação de entrada em toda borda\n- Autorização por objeto (evite IDOR)\n- Rate limiting em rotas públicas\n"
     "- Segredos fora do Git\n- HTTPS e cabeçalhos de segurança", ["Segurança", "APIs"]),
]

KNOWLEDGE = [
    ("Sobre a Vértice Digital", "A Vértice Digital é uma startup de tecnologia que projeta e constrói plataformas web, aplicativos, "
     "integrações e soluções de inteligência artificial. Atendemos empresas de logística, fintechs, engenharia e varejo. "
     "Nossa abordagem começa pela descoberta do problema de negócio, segue com arquitetura enxuta e entrega incremental."),
    ("Como trabalhamos", "Todo projeto passa por descoberta, requisitos, arquitetura, desenvolvimento iterativo, testes automatizados e deploy "
     "com CI/CD. Entregamos um MVP funcional em semanas e evoluímos com métricas. Propostas comerciais informam escopo, prazo e investimento. "
     "Os projetos são acompanhados pelo portal do cliente, com tarefas, documentos e status atualizados."),
    ("Inteligência artificial na Vértice", "Construímos assistentes com RAG, agentes que automatizam processos internos e classificação de leads. "
     "Usamos pgvector no PostgreSQL para busca semântica e uma camada de abstração que permite trocar o provedor de LLM sem reescrever o sistema. "
     "Priorizamos avaliação, privacidade dos dados e controle de custos."),
    ("Prazos e investimento", "Um MVP típico leva de 6 a 12 semanas. O investimento depende do escopo; enviamos proposta detalhada após a "
     "descoberta. Oferecemos contratos de evolução mensal com suporte e monitoramento."),
]


class Command(BaseCommand):
    help = "Popula o banco com dados de demonstração (idempotente)."

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Permite rodar com DEBUG desligado.")

    @transaction.atomic
    def handle(self, *args, **options):
        from django.conf import settings

        if not settings.DEBUG and not options["force"]:
            raise CommandError("Recusado: DEBUG está desligado. Use --force se tiver certeza (não em produção).")

        users = self._users()
        cats = {slug: Category.objects.update_or_create(slug=slug, defaults={"name": n, "order": o})[0]
                for n, slug, o in CATEGORIES}
        for cat, name, slug, summary, icon, feats in SERVICES:
            Service.objects.update_or_create(
                slug=slug, defaults={"category": cats[cat], "name": name, "summary": summary, "icon": icon,
                                     "features": feats, "description": summary, "order": 0})
        techs = {n: Technology.objects.get_or_create(slug=n.lower().replace(".", ""), defaults={"name": n})[0] for n in TECHS}
        for title, slug, client, industry, summary, challenge, solution, results, tech_names, accent, featured in CASES:
            case, _ = CaseStudy.objects.update_or_create(
                slug=slug, defaults={"title": title, "client_name": client, "industry": industry, "summary": summary,
                                     "challenge": challenge, "solution": solution, "results": results,
                                     "accent": accent, "is_featured": featured})
            case.technologies.set([techs[t] for t in tech_names])
        for i, (title, slug, excerpt, body, tags) in enumerate(POSTS):
            Post.objects.update_or_create(
                slug=slug, defaults={"title": title, "excerpt": excerpt, "body": body, "tags": tags,
                                     "status": PostStatus.PUBLISHED, "author": users["manager"],
                                     "published_at": timezone.now() - timedelta(days=7 * (i + 1))})
        Page.objects.update_or_create(
            slug="home", defaults={"title": "Início", "seo_title": "Vértice Digital — Tecnologia que move negócios",
                                   "seo_description": "Plataformas, integrações e IA sob medida para empresas."})
        self._crm(users)
        for title, content in KNOWLEDGE:
            doc, _ = KnowledgeDocument.objects.update_or_create(title=title, defaults={"content": content, "source": "seed"})
            index_document(doc)

        self.stdout.write(self.style.SUCCESS("Dados de demonstração criados."))
        self.stdout.write(f"  admin:   admin@vertice.digital   / {DEMO_PASSWORD}")
        self.stdout.write(f"  gerente: gerente@vertice.digital / {DEMO_PASSWORD}")
        self.stdout.write(f"  cliente: cliente@orbita.com.br   / {DEMO_PASSWORD}")

    def _users(self) -> dict[str, User]:
        specs = {
            "admin": ("admin@vertice.digital", "Ana Admin", Role.ADMIN),
            "manager": ("gerente@vertice.digital", "Marcos Gerente", Role.MANAGER),
            "member": ("dev@vertice.digital", "Daniela Dev", Role.MEMBER),
            "client": ("cliente@orbita.com.br", "Carlos Cliente", Role.CLIENT),
        }
        out = {}
        for key, (email, name, role) in specs.items():
            user, created = User.objects.get_or_create(email=email, defaults={"full_name": name, "role": role})
            if created:
                user.set_password(DEMO_PASSWORD)
                user.is_superuser = role == Role.ADMIN
                user.save()
            out[key] = user
        return out

    def _crm(self, users: dict[str, User]) -> None:
        orbita, _ = Company.objects.get_or_create(name="Orbita Engenharia", defaults={"industry": "Engenharia"})
        transl, _ = Company.objects.get_or_create(name="TransLog Brasil", defaults={"industry": "Logística"})
        c1, _ = Customer.objects.get_or_create(email="cliente@orbita.com.br", defaults={
            "name": "Carlos Cliente", "company": orbita, "user": users["client"], "phone": "+55 11 90000-0001"})
        c2, _ = Customer.objects.get_or_create(email="paula@translog.com.br", defaults={
            "name": "Paula Souza", "company": transl, "phone": "+55 11 90000-0002"})
        today = timezone.localdate()
        specs = [
            ("Portal de obras", c1, "in_progress", [("Modelagem de dados", "done"), ("API de documentos", "doing"),
                                                    ("Tela de aprovações", "todo")]),
            ("Roteirização v2", c2, "review", [("Integração com mapas", "done"), ("Painel operacional", "doing")]),
            ("Assistente de atendimento", c2, "planning", [("Descoberta e requisitos", "doing")]),
        ]
        for name, customer, status, tasks in specs:
            project, _ = Project.objects.update_or_create(
                name=name, defaults={"customer": customer, "status": status, "manager": users["manager"],
                                     "start_date": today - timedelta(days=30), "due_date": today + timedelta(days=45),
                                     "budget": 85000, "description": f"Projeto {name} para {customer.name}."})
            for title, st in tasks:
                Task.objects.update_or_create(project=project, title=title,
                                              defaults={"status": st, "assignee": users["member"],
                                                        "due_date": today + timedelta(days=14)})
            Proposal.objects.get_or_create(title=f"Proposta — {name}", defaults={
                "customer": customer, "project": project, "amount": 85000,
                "status": "accepted" if status != "planning" else "sent", "scope": "Escopo conforme descoberta."})
        leads = [
            ("Beatriz Lima", "beatriz@varejoplus.com.br", "+55 21 98888-1111", "Varejo Plus", "Queremos um assistente de IA para o SAC, com integração ao WhatsApp e ao nosso ERP.", LeadStatus.QUALIFIED),
            ("João Pedro", "joao@gmail.com", "", "", "Preciso de um site.", LeadStatus.NEW),
            ("Fernanda Alves", "fernanda@saudeconecta.com", "+55 31 97777-2222", "Saúde Conecta", "Plataforma de agendamento com portal do paciente e relatórios. Prazo de 3 meses.", LeadStatus.PROPOSAL),
            ("Ricardo Melo", "ricardo@agrotech.io", "+55 62 96666-3333", "AgroTech", "Dashboard de dados de sensores.", LeadStatus.CONTACTED),
            ("Camila Rocha", "camila@fintechx.com", "+55 11 95555-4444", "FintechX", "Antifraude com ML e APIs de integração bancária; precisamos de arquitetura e estimativa.", LeadStatus.WON),
            ("Lucas Prado", "lucas@hotmail.com", "", "", "Orçamento de app.", LeadStatus.LOST),
        ]
        for i, (name, email, phone, company, message, status) in enumerate(leads):
            lead, created = Lead.objects.get_or_create(email=email, defaults={
                "name": name, "phone": phone, "company_name": company, "message": message, "status": status,
                "score": compute_score(email=email, phone=phone, company_name=company, message=message),
                "assigned_to": users["member"]})
            if created:  # distribui as datas para o gráfico de 30 dias
                Lead.objects.filter(pk=lead.pk).update(created_at=timezone.now() - timedelta(days=i * 4 + 1))
