from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status
from api.models import Workspace, Membership, TechnicalProfile, ProfileEvidence

class WorkspaceAndDataTests(APITestCase):
    def setUp(self):
        self.owner=User.objects.create_user(username='workspace_owner',password='StrongPass123!')
        self.engineer=User.objects.create_user(username='workspace_engineer',password='StrongPass123!')
        self.viewer=User.objects.create_user(username='workspace_viewer',password='StrongPass123!')
        self.workspace=Workspace.objects.create(name='Engineering team',owner=self.owner)
        Membership.objects.create(workspace=self.workspace,user=self.engineer,role='ENGINEER')
        Membership.objects.create(workspace=self.workspace,user=self.viewer,role='VIEWER')
        self.profile=TechnicalProfile.objects.create(workspace=self.workspace,name='Example pack',component_type='BATTERY',created_by=self.owner)

    def test_owner_can_add_registered_member(self):
        self.client.force_authenticate(self.owner)
        response=self.client.post(f'/api/workspaces/{self.workspace.id}/members/',{'username':'workspace_viewer','role':'ENGINEER'},format='json')
        self.assertEqual(response.status_code,status.HTTP_200_OK)
        self.assertEqual(Membership.objects.get(workspace=self.workspace,user=self.viewer).role,'ENGINEER')

    def test_engineer_cannot_manage_workspace_members(self):
        self.client.force_authenticate(self.engineer)
        response=self.client.post(f'/api/workspaces/{self.workspace.id}/members/',{'username':'workspace_viewer','role':'VIEWER'},format='json')
        self.assertEqual(response.status_code,status.HTTP_403_FORBIDDEN)

    def test_viewer_cannot_create_component(self):
        self.client.force_authenticate(self.viewer)
        response=self.client.post('/api/profiles/',{'workspace':self.workspace.id,'name':'New profile','component_type':'BATTERY','specifications':{}},format='json')
        self.assertEqual(response.status_code,status.HTTP_403_FORBIDDEN)

    def test_owner_can_review_profile_evidence(self):
        evidence=ProfileEvidence.objects.create(profile=self.profile,source_title='Test sheet',field_path='voltage_min_v',value=60,unit='V')
        self.client.force_authenticate(self.owner)
        response=self.client.post(f'/api/profiles/{self.profile.id}/evidence/{evidence.id}/review/',{'review_state':'REVIEWED','reviewer_notes':'Checked source'},format='json')
        self.assertEqual(response.status_code,status.HTTP_200_OK)
        evidence.refresh_from_db()
        self.assertEqual(evidence.review_state,'REVIEWED')

    def test_engineer_cannot_mark_evidence_reviewed(self):
        evidence=ProfileEvidence.objects.create(profile=self.profile,source_title='Test sheet')
        self.client.force_authenticate(self.engineer)
        response=self.client.post(f'/api/profiles/{self.profile.id}/evidence/{evidence.id}/review/',{'review_state':'REVIEWED'},format='json')
        self.assertEqual(response.status_code,status.HTTP_403_FORBIDDEN)
