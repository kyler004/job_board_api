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
