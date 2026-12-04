-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN "voidedAt" TIMESTAMP(3),
ADD COLUMN "replacedById" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_replacedById_key" ON "Transaction"("replacedById");

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_replacedById_fkey" FOREIGN KEY ("replacedById") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
