from celery import shared_task


@shared_task(bind=True, max_retries=3, retry_backoff=True)
def index_document_task(self, document_id: str) -> int:
    from .models import KnowledgeDocument
    from .providers import ProviderError
    from .services import index_document

    document = KnowledgeDocument.objects.filter(pk=document_id).first()
    if document is None:
        return 0
    try:
        return index_document(document)
    except ProviderError as exc:
        raise self.retry(exc=exc) from exc
