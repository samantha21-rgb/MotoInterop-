from rest_framework.views import APIView
from rest_framework.response import Response
from .models import ProtocolSimulation,ComplianceEvidence,Membership
from .views import accessible
from .simulation import simulate_can_frame

def can_write(user, workspace):
    return workspace.owner_id == user.id or Membership.objects.filter(workspace=workspace, user=user, role__in=("OWNER", "ENGINEER")).exists()
class ProtocolSimulationView(APIView):
    def get(self,request):
        qs=ProtocolSimulation.objects.filter(workspace__in=accessible(request.user)).order_by("-created_at")[:50]
        return Response([{"id":x.id,"reference":x.reference,"name":x.name,"protocol":x.protocol,"outcome":x.outcome,"findings":x.findings,"created_at":x.created_at} for x in qs])
    def post(self,request):
        try: ws=accessible(request.user).get(pk=request.data.get("workspace"))
        except Exception: return Response({"detail":"Accessible workspace required."},status=400)
        if not can_write(request.user, ws): return Response({"detail":"Workspace engineer or owner permission required."},status=403)
        frame=request.data.get("frame",{}); result=simulate_can_frame(frame)
        x=ProtocolSimulation.objects.create(workspace=ws,name=request.data.get("name","CAN frame validation"),protocol=request.data.get("protocol","CAN_DEMO_V1"),input_frame=frame,output_frames=[result.get("decoded",{})],outcome=result["outcome"],findings=result["findings"],created_by=request.user)
        return Response({"id":x.id,"reference":x.reference,**result},status=201)
class ComplianceEvidenceView(APIView):
    def get(self,request):
        qs=ComplianceEvidence.objects.filter(workspace__in=accessible(request.user))
        wid=request.query_params.get("workspace")
        if wid: qs=qs.filter(workspace_id=wid)
        return Response([{"id":x.id,"framework":x.framework,"requirement_code":x.requirement_code,"requirement_title":x.requirement_title,"applicability":x.applicability,"status":x.status,"evidence_description":x.evidence_description,"source_url":x.source_url} for x in qs])
    def post(self,request):
        try: ws=accessible(request.user).get(pk=request.data.get("workspace"))
        except Exception: return Response({"detail":"Accessible workspace required."},status=400)
        if not can_write(request.user, ws): return Response({"detail":"Workspace engineer or owner permission required."},status=403)
        framework=request.data.get("framework","").strip(); code=request.data.get("requirement_code","").strip(); title=request.data.get("requirement_title","").strip()
        if not framework or not title: return Response({"detail":"Framework and requirement title are required."},status=400)
        x=ComplianceEvidence.objects.create(workspace=ws,framework=framework,requirement_code=code,requirement_title=title,applicability=request.data.get("applicability","TO_BE_CONFIRMED"),status=request.data.get("status","NOT_ASSESSED"),evidence_description=request.data.get("evidence_description",""),source_url=request.data.get("source_url",""))
        return Response({"id":x.id,"status":x.status},status=201)

class CatalogueSchemaView(APIView):
    """Expose controlled specification fields and evidence metadata scores."""
    def get(self, request):
        from .catalogue_schema import FIELD_SCHEMA
        from .models import TechnicalProfile
        from .catalogue_schema import evidence_quality
        if request.query_params.get("profile"):
            try:
                profile = TechnicalProfile.objects.filter(workspace__in=accessible(request.user)).get(pk=request.query_params["profile"])
            except TechnicalProfile.DoesNotExist:
                return Response({"detail": "Profile not found."}, status=404)
            return Response({"profile": profile.reference, "evidence_quality": evidence_quality(profile),
                             "specifications": profile.specifications})
        return Response({"fields": FIELD_SCHEMA, "policy": "Unknown fields are retained as supplied. Unit conversions are explicit and conservative; no unsupported equivalence is inferred."})
