from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Company, Job
from .serializers import (
    CompanySerializer, 
    JobListSerializer, 
    JobDetailSerializer
)

class CompanyViewSet(viewsets.ModelViewSet):
    """
    ViewSet for viewing and editing companies.
    """
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'location']
    ordering_fields = ['created_at', 'name']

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
