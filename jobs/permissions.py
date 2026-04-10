from rest_framework import permissions

class IsEmployer(permissions.BasePermission):
    """
    Allows access only to users with the 'employer' role.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, 'role') and request.user.role == 'employer')

class IsJobSeeker(permissions.BasePermission):
    """
    Allows access only to users with the 'job_seeker' role.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, 'role') and request.user.role == 'job_seeker')

class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Object-level permission to only allow owners of an object to edit it.
    Assumes the model instance has an `owner` or `employer` attribute.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request,
        if request.method in permissions.SAFE_METHODS:
            return True

        # Instance must have an attribute named `owner` or `employer`.
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        elif hasattr(obj, 'employer'):
            return obj.employer == request.user
        return False
