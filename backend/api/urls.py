from django.urls import path,include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenBlacklistView,
)
from .views import *
from .views_extra import ProtocolSimulationView,ComplianceEvidenceView,CatalogueSchemaView
from .views import WorkspaceMembersView
from .views_mobility import (MobilityOverviewView, StationListCreateView, DriverProfileView, BookingListCreateView, BookingActionView, DriverLocationView, BookingLocationView, OTPRequestView, OTPVerifyView, SupportTicketView, WhatsAppWebhookView, WhatsAppInboxView, NotificationListView, WalletView, MpesaSTKPushView, MpesaCallbackView, TripRatingView, MarketplaceView, FinanceOffersView, FinanceApplicationsView, BatteryPassportView, ServiceRecordsView, NotificationPreferencesView, MobilityAdminOverviewView, MobilityAdminReviewView, NotificationDeliveryStatusView,)
from rest_framework.throttling import ScopedRateThrottle

from .access_views import (
    SecurityRoleListView,
    RoleAssignmentListCreateView,
    RoleAssignmentRevokeView,
)


router=DefaultRouter()
router.register("profiles",ProfileViewSet,basename="profiles")
router.register("analyses",AnalysisViewSet,basename="analyses")
router.register("contracts",ContractViewSet,basename="contracts")
urlpatterns=[
path(
    "webhooks/whatsapp/",
    WhatsAppWebhookView.as_view(),
    name="whatsapp-webhook",
),
path(
    "mobility/whatsapp/inbox/",
    WhatsAppInboxView.as_view(),
    name="whatsapp-inbox",
),
 path("mobility/overview/",MobilityOverviewView.as_view()),
 path("mobility/stations/",StationListCreateView.as_view()),
 path("mobility/driver-profile/",DriverProfileView.as_view()),
 path("mobility/bookings/",BookingListCreateView.as_view()),
 path("mobility/bookings/<int:booking_id>/<str:action>/",BookingActionView.as_view()),
 path("mobility/bookings/<int:booking_id>/location/",BookingLocationView.as_view()),
 path("mobility/bookings/<int:booking_id>/rating/",TripRatingView.as_view()),
 path("mobility/bookings/<int:booking_id>/location-ping/",DriverLocationView.as_view()),
 path("mobility/otp/request/",OTPRequestView.as_view()),
 path("mobility/otp/verify/",OTPVerifyView.as_view()),
 path("mobility/support/",SupportTicketView.as_view()),
 path("mobility/notifications/",NotificationListView.as_view()),
 path(
    "mobility/notifications/<int:notification_id>/delivery-status/",
    NotificationDeliveryStatusView.as_view(),
    name="notification-delivery-status",
),
 path("mobility/notifications/preferences/",NotificationPreferencesView.as_view()),
 path("mobility/admin/overview/",MobilityAdminOverviewView.as_view()),
 path("mobility/admin/review/<str:kind>/<int:object_id>/",MobilityAdminReviewView.as_view()),
 path("mobility/wallet/",WalletView.as_view()),
 path("mobility/payments/mpesa/stk/",MpesaSTKPushView.as_view()),
 path("mobility/payments/mpesa/callback/",MpesaCallbackView.as_view()),
 path("mobility/marketplace/",MarketplaceView.as_view()),
 path("mobility/finance/offers/",FinanceOffersView.as_view()),
 path("mobility/finance/applications/",FinanceApplicationsView.as_view()),
 path("mobility/battery-passports/",BatteryPassportView.as_view()),
 path("mobility/service-records/",ServiceRecordsView.as_view()),
path("auth/register/", RegisterView.as_view()),
path("auth/token/", MFALoginView.as_view()),
path("auth/mfa/challenge/", MFALoginVerifyView.as_view()),
path("auth/logout/", TokenBlacklistView.as_view()),
path("auth/token/refresh/", TokenRefreshView.as_view()),
path("auth/password-reset/", PasswordResetRequestView.as_view()),
path("auth/password-reset/confirm/", PasswordResetConfirmView.as_view()),
path("auth/email-verification/", EmailVerificationRequestView.as_view()),
path("auth/email-verification/confirm/", EmailVerificationConfirmView.as_view()),
path("auth/mfa/enrol/", MFAEnrollmentView.as_view()),
path("auth/mfa/confirm/", MFAConfirmEnrollmentView.as_view()),
path("auth/me/", MeView.as_view()),
path(
    "auth/me/profile-photo/",
    ProfilePhotoUploadView.as_view(),
    name="profile-photo-upload"
),
 path("workspaces/",WorkspaceView.as_view()),path("workspaces/<int:workspace_id>/members/",WorkspaceMembersView.as_view()),path("dashboard/",DashboardView.as_view()),
 path("datasets/import/",DatasetUploadView.as_view()),path("simulations/",ProtocolSimulationView.as_view()),
 path("compliance/evidence/",ComplianceEvidenceView.as_view()),path("catalogue/schema/",CatalogueSchemaView.as_view()),path("",include(router.urls)),
 path("access/roles/", SecurityRoleListView.as_view()),
path("access/assignments/", RoleAssignmentListCreateView.as_view()),
path(
    "access/assignments/<int:assignment_id>/revoke/",
    RoleAssignmentRevokeView.as_view(),
),
]
