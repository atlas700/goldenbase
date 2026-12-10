CREATE TABLE "message_threads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"first_member_id" text NOT NULL,
	"second_member_id" text,
	"last_message_at" timestamp with time zone NOT NULL,
	CONSTRAINT "message_threads_tenant_id" UNIQUE("organization_id","id"),
	CONSTRAINT "message_threads_pair" UNIQUE NULLS NOT DISTINCT("organization_id","first_member_id","second_member_id"),
	CONSTRAINT "message_threads_distinct_members" CHECK ("message_threads"."first_member_id" <> "message_threads"."second_member_id")
);
--> statement-breakpoint
CREATE TABLE "workspace_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"thread_id" uuid NOT NULL,
	"sender_member_id" text NOT NULL,
	"request_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
	CONSTRAINT "workspace_messages_sender_request" UNIQUE("organization_id","sender_member_id","request_id"),
	CONSTRAINT "workspace_messages_body" CHECK (length("workspace_messages"."body") between 1 and 2000 and length(btrim("workspace_messages"."body")) > 0)
);
--> statement-breakpoint
ALTER TABLE "audit_logs" DROP CONSTRAINT "audit_logs_entity";--> statement-breakpoint
ALTER TABLE "audit_logs" DROP CONSTRAINT "audit_logs_action";--> statement-breakpoint
ALTER TABLE "message_threads" ADD CONSTRAINT "message_threads_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message_threads" ADD CONSTRAINT "message_threads_first_member" FOREIGN KEY ("organization_id","first_member_id") REFERENCES "public"."organization_role_assignments"("organization_id","membership_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message_threads" ADD CONSTRAINT "message_threads_second_member" FOREIGN KEY ("organization_id","second_member_id") REFERENCES "public"."organization_role_assignments"("organization_id","membership_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_messages" ADD CONSTRAINT "workspace_messages_thread" FOREIGN KEY ("organization_id","thread_id") REFERENCES "public"."message_threads"("organization_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_messages" ADD CONSTRAINT "workspace_messages_sender" FOREIGN KEY ("organization_id","sender_member_id") REFERENCES "public"."organization_role_assignments"("organization_id","membership_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "message_threads_tenant_activity" ON "message_threads" USING btree ("organization_id","last_message_at","id");--> statement-breakpoint
CREATE INDEX "workspace_messages_thread_history" ON "workspace_messages" USING btree ("organization_id","thread_id","created_at","id");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_entity" CHECK ("audit_logs"."entity_type" in ('organization', 'staff', 'catalog_unit', 'product_category', 'product', 'supplier', 'warehouse',
    'purchase', 'receipt', 'supplier_payable', 'inventory_adjustment', 'supplier_payment', 'payment_reduction', 'message_thread'));--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_action" CHECK ("audit_logs"."action" in ('create', 'update', 'deactivate', 'activate', 'order', 'cancel', 'accept', 'approve_variance',
    'adjust', 'record', 'reduce', 'role', 'invite', 'add', 'revoke', 'review'));