from django.db import models
from django.conf import settings

# Create your models here.

class Student(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,   #Connects Student with your custom User.
        on_delete=models.CASCADE     #CASCADE -> If user deleted → student profile deleted automatically.
    )

    college = models.CharField(max_length=150)
    branch = models.CharField(max_length=100)
    graduation_year = models.IntegerField(null=True, blank=True)
    skills = models.TextField()

    profile_image = models.ImageField(
        upload_to='student_profiles/',
        blank=True,    #Form allows empty value.
        null=True    #Database allows empty value.
    )

    resume = models.FileField(
        upload_to='resumes/',
        blank=True,
        null=True
    )

    def __str__(self):
        return self.user.username