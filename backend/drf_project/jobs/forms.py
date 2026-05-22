from django import forms
from .models import Job


class JobForm(forms.ModelForm):

    class Meta:
        model = Job
        exclude = ["company", "posted_date"]    #Company is automatically detected from logged-in user.