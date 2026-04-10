from django_filters import rest_framework as filters
from .models import Job

class JobFilter(filters.FilterSet):
    min_salary = filters.NumberFilter(field_name="salary_min", lookup_expr='gte')
    max_salary = filters.NumberFilter(field_name="salary_max", lookup_expr='lte')
    
    # Custom filter for 'posted_last_n_days'
    posted_recently = filters.NumberFilter(method='filter_posted_recently')

    class Meta:
        model = Job
        fields = ['job_type', 'location', 'company', 'is_active', 'min_salary', 'max_salary']

    def filter_posted_recently(self, queryset, name, value):
        from django.utils import timezone
        import datetime
        days = int(value)
        return queryset.filter(created_at__gte=timezone.now() - datetime.timedelta(days=days))
