from rest_framework import serializers
from .models import Company, Job, Application

class CompanySerializer(serializers.ModelSerializer):
    jobs_count = serializers.SerializerMethodField()
    owner = serializers.ReadOnlyField(source='owner.username')

    class Meta: 
        model = Company
        fields = [
            'id', 'owner', 'name', 'description', 'website', 'location' ,'logo', 
            'jobs_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_jobs_count(self, obj):
        """Get the number of active jobs for this company"""
        return obj.jobs.filter(status='open').count()

class JobListSerializer(serializers.ModelSerializer):
    """Lighter serializer for list views"""
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_location = serializers.ReadOnlyField(source='company.location')
    employer = serializers.ReadOnlyField(source='employer.username')

    class Meta: 
        model = Job
        fields = [
            'id', 'employer', 'title', 'company_name', 'company_location', 'location', 'salary_min',
            'salary_max', 'job_type', 'status', 'created_at'
        ]
    
class JobDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for single job views"""
    company = CompanySerializer(read_only=True)
    company_id = serializers.PrimaryKeyRelatedField(
        queryset=Company.objects.all(), 
        source='company',
        write_only=True
    )
    employer = serializers.ReadOnlyField(source='employer.username')

    class Meta:
        model = Job
        fields = [
            'id', 'employer', 'company', 'company_id', 'title', 
            'description', 'requirements', 'location',
            'salary_min', 'salary_max', 'job_type',
            'status', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']

class ApplicationSerializer(serializers.ModelSerializer):
    applicant_name = serializers.ReadOnlyField(source='applicant.username')
    job_title = serializers.ReadOnlyField(source='job.title')

    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_title', 'applicant', 'applicant_name',
            'cover_letter', 'status', 'applied_at'
        ]
        read_only_fields = ['applicant', 'applied_at']

    def validate(self, data):
        """
        Check that the job is still open for applications.
        """
        job = data.get('job')
        if job and job.status != 'open':
            raise serializers.ValidationError(
                "This position is no longer accepting applications."
            )
        
        # Check for duplicate applications
        user = self.context['request'].user
        if Application.objects.filter(job=job, applicant=user).exists():
            raise serializers.ValidationError(
                "You have already applied for this position."
            )
        return data