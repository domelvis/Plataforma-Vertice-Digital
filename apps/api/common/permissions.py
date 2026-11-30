from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsStaffRole(BasePermission):
    """Equipe interna (admin, gerente, membro)."""

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff_role)


class IsManagerRole(BasePermission):
    """Admin ou gerente."""

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.is_manager_role)


class IsStaffOrReadOnly(BasePermission):
    """Leitura pública; escrita apenas equipe interna."""

    def has_permission(self, request, view) -> bool:
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff_role)


class HasInternalToken(BasePermission):
    """Autenticação serviço-a-serviço (Flask -> Django) via header X-Internal-Token."""

    def has_permission(self, request, view) -> bool:
        import hmac

        from django.conf import settings

        provided = request.headers.get("X-Internal-Token", "")
        return bool(provided) and hmac.compare_digest(provided, settings.INTERNAL_API_TOKEN)
