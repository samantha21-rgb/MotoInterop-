from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0006_notificationmessage_deduplication_key"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name="mobilitybooking",
            name="scheduled_for",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="ride_category",
            field=models.CharField(default="E_MOTO", max_length=32),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="payment_method",
            field=models.CharField(default="MPESA", max_length=20),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="passenger_count",
            field=models.PositiveSmallIntegerField(default=1),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="book_for_other",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="passenger_name",
            field=models.CharField(blank=True, max_length=120),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="passenger_phone",
            field=models.CharField(blank=True, max_length=24),
        ),
        migrations.AddField(
            model_name="mobilitybooking",
            name="ride_notes",
            field=models.TextField(blank=True),
        ),
        migrations.CreateModel(
            name="TripRating",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("score", models.PositiveSmallIntegerField()),
                ("feedback", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("booking", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="passenger_rating", to="api.mobilitybooking")),
                ("customer", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="mobility_trip_ratings", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-created_at"]},
        ),
    ]
