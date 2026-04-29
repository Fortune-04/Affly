-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productUrl" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "productPrice" TEXT,
    "productImage" TEXT,
    "platform" TEXT NOT NULL,
    "generatedText" TEXT NOT NULL,
    "threadPostId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "errorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "threadsUserId" TEXT NOT NULL DEFAULT '',
    "threadsToken" TEXT NOT NULL DEFAULT '',
    "openaiKey" TEXT NOT NULL DEFAULT '',
    "defaultTone" TEXT NOT NULL DEFAULT 'casual',
    "defaultLanguage" TEXT NOT NULL DEFAULT 'en',
    "includeEmoji" BOOLEAN NOT NULL DEFAULT true,
    "includeHashtags" BOOLEAN NOT NULL DEFAULT true
);
