from pydantic import BaseModel, ConfigDict, Field


class PreviewRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    template_file_id: str = Field(..., alias="templateFileId")
    json_text: str = Field(..., alias="jsonText")


class ExportRequest(PreviewRequest):
    pass


class RenderStats(BaseModel):
    total: int
    replaced: int
    skipped: int


class PreviewResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    html_preview: str = Field(..., alias="htmlPreview")
    stats: RenderStats
    unresolved_placeholders: list[str] = Field(
        default_factory=list, alias="unresolvedPlaceholders"
    )


