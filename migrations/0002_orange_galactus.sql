ALTER TABLE "sales" DROP CONSTRAINT "sales_table_id_tables_id_fk";
--> statement-breakpoint
ALTER TABLE "sales" ALTER COLUMN "table_id" SET DATA TYPE varchar(100);