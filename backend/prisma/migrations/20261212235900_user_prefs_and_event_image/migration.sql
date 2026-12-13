-- AlterTable
ALTER TABLE "User"
ADD COLUMN "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "eventRecommendations" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "smsNotifications" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Event"
ADD COLUMN "imageUrl" TEXT;
