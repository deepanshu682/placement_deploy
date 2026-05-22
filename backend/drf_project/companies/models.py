from django.db import models
from django.conf import settings

# Create your models here.

class Company(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    company_name = models.CharField(max_length=200)
    website = models.URLField(blank=True)
    location = models.CharField(max_length=150)
    description = models.TextField()

    logo = models.ImageField(
        upload_to='company_logos/',
        blank=True,
        null=True
    )

    is_approved = models.BooleanField(default=False)

    def __str__(self):
        return self.company_name