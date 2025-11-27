-- Add indexes for better query performance

-- Complaint indexes
CREATE INDEX IF NOT EXISTS "Complaint_createdById_idx" ON "Complaint"("createdById");
CREATE INDEX IF NOT EXISTS "Complaint_assigneeId_idx" ON "Complaint"("assigneeId");
CREATE INDEX IF NOT EXISTS "Complaint_status_idx" ON "Complaint"("status");
CREATE INDEX IF NOT EXISTS "Complaint_priority_idx" ON "Complaint"("priority");
CREATE INDEX IF NOT EXISTS "Complaint_categoryId_idx" ON "Complaint"("categoryId");
CREATE INDEX IF NOT EXISTS "Complaint_departmentId_idx" ON "Complaint"("departmentId");
CREATE INDEX IF NOT EXISTS "Complaint_status_priority_idx" ON "Complaint"("status", "priority");
CREATE INDEX IF NOT EXISTS "Complaint_createdAt_idx" ON "Complaint"("createdAt");
CREATE INDEX IF NOT EXISTS "Complaint_updatedAt_idx" ON "Complaint"("updatedAt");

-- ComplaintActivity indexes
CREATE INDEX IF NOT EXISTS "ComplaintActivity_complaintId_idx" ON "ComplaintActivity"("complaintId");
CREATE INDEX IF NOT EXISTS "ComplaintActivity_performedById_idx" ON "ComplaintActivity"("performedById");
CREATE INDEX IF NOT EXISTS "ComplaintActivity_createdAt_idx" ON "ComplaintActivity"("createdAt");

-- Attachment indexes
CREATE INDEX IF NOT EXISTS "Attachment_complaintId_idx" ON "Attachment"("complaintId");

-- ComplaintCategory indexes
CREATE INDEX IF NOT EXISTS "ComplaintCategory_departmentId_idx" ON "ComplaintCategory"("departmentId");

