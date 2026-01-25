from rest_framework import serializers
from .models import Company, Job

class CompanySerializer(serializers.ModelSerializer):
    jobs_count = serializers.SerializerMethodField()

    class Meta: 
        model = Company
        fields = [
            'id', 'name', 'description', 'website', 'location' ,'logo', 
            'jobs_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_jobs_count(self, obj):
        """Get the number of active jobs for this company"""
        return obj.jobs.filter(is_active=True).count()

class JobListSerializer(serializers.ModelSerializer):
    """Lighter serializer for list views"""
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_location = serializers.ClassLookupDict(source='company.location', read_only=True)

    class Meta: 
        model = Job
        fields = [
            'id', 'title', 'company_name', 'company_location', 'location', 'salary_min',
            'salary_max', 'job_type', 'created_at'
        ]
    
class JobDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for single job views"""
    company = CompanySerializer(read_only=True)
    company_id = serializers.PrimaryKeyRelatedField(
        queryset=Company.objects.all(), 
        source='company',
        write_only=True
    )

    class Meta:
        model = Job
        fields = [
            'id', 'company', 'company_id', 'title', 
            'description', 'requirements', 'location',
            'salary_min', 'salary_max', 'job_type',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']