from rest_framework import viewsets, filters, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Company, Job, Application
from .serializers import (
    CompanySerializer, 
    JobListSerializer, 
    JobDetailSerializer,
    ApplicationSerializer
)
from .permissions import IsEmployer, IsOwnerOrReadOnly, IsJobSeeker

class CompanyViewSet(viewsets.ModelViewSet):
    """
    ViewSet for viewing and editing companies.
    """
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'location']
    ordering_fields = ['created_at', 'name']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsEmployer, IsOwnerOrReadOnly]
        else:
            permission_classes = []
        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=['get'])
    def jobs(self, request, pk=None):
        """Get all active jobs for a specific company"""
        company = self.get_object()
        jobs = company.jobs.filter(is_active=True)
        serializer = JobListSerializer(jobs, many=True)
        return Response(serializer.data)


class JobViewSet(viewsets.ModelViewSet):
    """
    ViewSet for viewing and editing job postings.
    """
    queryset = Job.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['job_type', 'location', 'company', 'is_active']
    search_fields = ['title', 'description', 'requirements']
    ordering_fields = ['created_at', 'salary_max']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsEmployer, IsOwnerOrReadOnly]
        else:
            permission_classes = []
        return [permission() for permission in permission_classes]

    def get_serializer_class(self):
        if self.action == 'list':
            return JobListSerializer
        return JobDetailSerializer

    def get_queryset(self):
        queryset = Job.objects.all()
        if self.action == 'list':
            # Only show active jobs in the list view by default
            # unless a specific filter is provided
            is_active = self.request.query_params.get('is_active')
            if is_active is None:
                queryset = queryset.filter(is_active=True)
        return queryset

    def perform_create(self, serializer):
        serializer.save(employer=self.request.user)


class ApplicationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for job applications.
    Job Seekers can apply to jobs and see their own applications.
    Employers can see applications for their jobs and update status.
    """
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'role') and user.role == 'employer':
            return Application.objects.filter(job__employer=user)
        return Application.objects.filter(applicant=user)

    def get_permissions(self):
        if self.action == 'create':
            permission_classes = [permissions.IsAuthenticated, IsJobSeeker]
        elif self.action in ['update', 'partial_update']:
            # Typically employers update the status
            permission_classes = [permissions.IsAuthenticated, IsEmployer]
        elif self.action == 'destroy':
            # Optionally allow seekers to withdraw application (destroy)
            permission_classes = [permissions.IsAuthenticated]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)
