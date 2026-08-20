-- CreateEnum
CREATE TYPE "GMPLevel" AS ENUM ('INTERDIT', 'FORME', 'SOUS_SUPERVISION', 'HABILITE_AUTONOME', 'EXPERT_FORMATEUR');

-- CreateTable
CREATE TABLE "Zone" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployeeEquipmentHabilitation" (
    "id" SERIAL NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "equipmentId" INTEGER NOT NULL,
    "level" "GMPLevel" NOT NULL,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmployeeEquipmentHabilitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployeeZoneAccess" (
    "id" SERIAL NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "zoneId" INTEGER NOT NULL,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmployeeZoneAccess_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EmployeeEquipmentHabilitation_employeeId_equipmentId_key" ON "EmployeeEquipmentHabilitation"("employeeId", "equipmentId");

-- CreateIndex
CREATE UNIQUE INDEX "EmployeeZoneAccess_employeeId_zoneId_key" ON "EmployeeZoneAccess"("employeeId", "zoneId");

-- AddForeignKey
ALTER TABLE "Zone" ADD CONSTRAINT "Zone_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeEquipmentHabilitation" ADD CONSTRAINT "EmployeeEquipmentHabilitation_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeEquipmentHabilitation" ADD CONSTRAINT "EmployeeEquipmentHabilitation_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeEquipmentHabilitation" ADD CONSTRAINT "EmployeeEquipmentHabilitation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeZoneAccess" ADD CONSTRAINT "EmployeeZoneAccess_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeZoneAccess" ADD CONSTRAINT "EmployeeZoneAccess_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "Zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeZoneAccess" ADD CONSTRAINT "EmployeeZoneAccess_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
