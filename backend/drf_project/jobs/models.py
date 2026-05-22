from django.db import models
from companies.models import Company


# Create your models here.
class Job(models.Model):

    JOB_TYPE_CHOICES = (
        ('internship', 'Internship'),
        ('fulltime', 'Full Time'),
    )

    title = models.CharField(max_length=200)
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="jobs"
    )

    description = models.TextField()
    location = models.CharField(max_length=150)
    salary = models.CharField(max_length=100)

    job_type = models.CharField(
        max_length=20,
        choices=JOB_TYPE_CHOICES
    )

    deadline = models.DateField()
    posted_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.company.company_name}"