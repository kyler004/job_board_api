from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from users.models import User
from jobs.models import Company, Job, Application

class JobBoardTests(APITestCase):
    def setUp(self):
        # Create users
        self.employer_user = User.objects.create_user(
            username='employer', password='password123', role='employer'
        )
        self.seeker_user = User.objects.create_user(
            username='seeker', password='password123', role='job_seeker'
        )
        
        # Create a company and a job
        self.company = Company.objects.create(
            owner=self.employer_user,
            name="Tech Corp",
            description="Leading tech firm",
            location="San Francisco"
        )
        self.job = Job.objects.create(
            employer=self.employer_user,
            company=self.company,
            title="Senior Dev",
            description="Building cool stuff",
            requirements="Python, Django",
            location="Remote",
            salary_min=100000,
            salary_max=150000,
            job_type='full_time'
        )

    def test_registration_with_role(self):
        url = reverse('rest_register')
        data = {
            "username": "new_user",
            "email": "new@example.com",
            "password1": "StrongP@ssw0rd99!",
            "password2": "StrongP@ssw0rd99!",
            "role": "employer"
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(username="new_user")
        self.assertEqual(user.role, "employer")

    def test_employer_can_create_job(self):
        self.client.force_authenticate(user=self.employer_user)
        url = reverse('job-list')
        data = {
            "title": "Junior Dev",
            "company_id": self.company.id,
            "description": "Learning stuff",
            "requirements": "Python",
            "location": "Remote",
            "salary_min": 50000,
            "salary_max": 70000,
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_seeker_cannot_create_job(self):
        self.client.force_authenticate(user=self.seeker_user)
        url = reverse('job-list')
        data = {"title": "Illegal Job", "company_id": self.company.id}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_seeker_can_apply_to_job(self):
        self.client.force_authenticate(user=self.seeker_user)
        url = reverse('application-list')
        data = {
            "job": self.job.id,
            "cover_letter": "I love Python!"
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Application.objects.count(), 1)

    def test_job_salary_filtering(self):
        # Create another job with lower salary
        Job.objects.create(
            employer=self.employer_user,
            company=self.company,
            title="Intern",
            description="Coffee runs",
            requirements="None",
            location="Office",
            salary_min=20000,
            salary_max=30000
        )
        
        url = reverse('job-list')
        # Filter for high salary
        response = self.client.get(url, {'min_salary': 80000})
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['title'], "Senior Dev")

        # Filter for low salary
        response = self.client.get(url, {'max_salary': 40000})
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['title'], "Intern")

    def test_cannot_apply_to_filled_job(self):
        """Verify that applying to a job with status other than 'open' fails."""
        self.job.status = 'filled'
        self.job.save()

        self.client.force_authenticate(user=self.seeker_user)
        url = reverse('application-list')
        data = {
            "job": self.job.id,
            "cover_letter": "I'm too late!"
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("no longer accepting applications", str(response.data))
