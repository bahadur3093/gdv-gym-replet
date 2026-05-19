import { useLocation } from "wouter";
import {
  useListMaintenancePayments,
  usePayMaintenance,
  getListMaintenancePaymentsQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

function PageHeader() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();

  return (
    <header className="border-b border-border bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation("/dashboard")}
          className="text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div>
          <h1 className="font-semibold text-foreground">Maintenance</h1>
          <p className="text-xs text-muted-foreground">{user?.villa_number}</p>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          logout();
          queryClient.clear();
          setLocation("/");
        }}
        data-testid="button-logout"
      >
        Sign out
      </Button>
    </header>
  );
}

const MONTH_NAMES: Record<string, string> = {
  "01": "January", "02": "February", "03": "March", "04": "April",
  "05": "May", "06": "June", "07": "July", "08": "August",
  "09": "September", "10": "October", "11": "November", "12": "December",
};

function formatMonth(month: string) {
  const [year, m] = month.split("-");
  return `${MONTH_NAMES[m] ?? m} ${year}`;
}

export default function MaintenancePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useListMaintenancePayments({
    query: { queryKey: getListMaintenancePaymentsQueryKey() },
  });

  const payMutation = usePayMaintenance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMaintenancePaymentsQueryKey() });
        toast({ title: "Payment recorded", description: "Maintenance marked as paid" });
      },
      onError: (err: any) => {
        toast({ title: "Payment failed", description: err?.data?.error ?? "Could not process payment", variant: "destructive" });
      },
    },
  });

  const currentMonth = new Date().toISOString().slice(0, 7);
  const payments = data?.payments ?? [];

  const paidCount = payments.filter((p) => p.status === "paid").length;
  const totalCount = payments.length;

  return (
    <div className="min-h-screen bg-background">
      <PageHeader />
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-foreground">Payment History</h2>
          <p className="text-muted-foreground text-sm mt-1">Maintenance fee: AED 1,200 / month</p>
        </div>

        {/* Summary card */}
        {!isLoading && (
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Paid months</p>
                  <p className="text-3xl font-bold text-foreground mt-1" data-testid="text-paid-count">
                    {paidCount}
                    <span className="text-lg font-normal text-muted-foreground">/{totalCount}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total paid</p>
                  <p className="text-xl font-semibold text-foreground mt-1" data-testid="text-total-paid">
                    AED {(paidCount * 1200).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment list */}
        <div className="space-y-2">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-8 w-20" />
                </div>
              ))
            : payments.map((payment) => {
                const isPaid = payment.status === "paid";
                const isCurrentMonth = payment.month === currentMonth;
                return (
                  <div
                    key={payment.id}
                    data-testid={`row-payment-${payment.id}`}
                    className={`flex items-center justify-between p-4 bg-card border rounded-xl transition-colors ${
                      isCurrentMonth ? "border-primary/30 bg-primary/5" : "border-border"
                    }`}
                  >
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        {formatMonth(payment.month)}
                        {isCurrentMonth && (
                          <span className="ml-2 text-xs text-primary font-medium">Current</span>
                        )}
                      </p>
                      {isPaid && payment.paid_at && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Paid {new Date(payment.paid_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {isPaid ? (
                        <Badge
                          className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/10"
                          data-testid={`badge-paid-${payment.id}`}
                        >
                          Paid
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => payMutation.mutate({ data: { month: payment.month } })}
                          disabled={payMutation.isPending}
                          data-testid={`button-pay-${payment.id}`}
                        >
                          {payMutation.isPending ? "Processing..." : "Pay"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
        </div>

        {/* Pay current month if not in list */}
        {!isLoading && !payments.find((p) => p.month === currentMonth) && (
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{formatMonth(currentMonth)}</p>
                  <p className="text-xs text-muted-foreground">Current month — not yet recorded</p>
                </div>
                <Button
                  onClick={() => payMutation.mutate({ data: { month: currentMonth } })}
                  disabled={payMutation.isPending}
                  data-testid="button-pay-current"
                >
                  {payMutation.isPending ? "Processing..." : "Pay AED 1,200"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
