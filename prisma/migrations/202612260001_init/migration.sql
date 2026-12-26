CREATE TABLE "Document" ("id" TEXT NOT NULL PRIMARY KEY,"kind" TEXT NOT NULL,"payload" TEXT NOT NULL,"createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" DATETIME NOT NULL);
CREATE INDEX "Document_kind_createdAt_idx" ON "Document"("kind","createdAt");
