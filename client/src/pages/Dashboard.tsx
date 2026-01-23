import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useWallet } from "@/context/WalletContext";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  FileText,
  Shield,
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Plus,
  Eye,
  Lock,
} from "lucide-react";
import { SiEthereum } from "react-icons/si";
import { formatAddress } from "@/lib/web3";
import type { MedicalScan, MedicalRecord, Payment, AccessPermission } from "@shared/schema";

export default function Dashboard() {
  const { wallet, connect, isConnecting } = useWallet();

  const { data: scans, isLoading: scansLoading } = useQuery<MedicalScan[]>({
    queryKey: ["/api/scans", wallet.address],
    queryFn: async () => {
      const res = await fetch(`/api/scans?walletAddress=${wallet.address}`);
      return res.json();
    },
    enabled: wallet.isConnected && !!wallet.address,
  });

  const { data: records, isLoading: recordsLoading } = useQuery<MedicalRecord[]>({
    queryKey: ["/api/records", wallet.address],
    queryFn: async () => {
      const res = await fetch(`/api/records?walletAddress=${wallet.address}`);
      return res.json();
    },
    enabled: wallet.isConnected && !!wallet.address,
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments", wallet.address],
    queryFn: async () => {
      const res = await fetch(`/api/payments?walletAddress=${wallet.address}`);
      return res.json();
    },
    enabled: wallet.isConnected && !!wallet.address,
  });

  const { data: permissions, isLoading: permissionsLoading } = useQuery<AccessPermission[]>({
    queryKey: ["/api/permissions", wallet.address],
    queryFn: async () => {
      const res = await fetch(`/api/permissions?walletAddress=${wallet.address}`);
      return res.json();
    },
    enabled: wallet.isConnected && !!wallet.address,
  });

  if (!wallet.isConnected) {
    return (
      <div className="container mx-auto px-4 py-20">
        <Card className="max-w-lg mx-auto text-center">
          <CardContent className="py-12">
            <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-6">
              Connect your Web3 wallet to access your medical records, scan history, and payments.
            </p>
            <Button onClick={connect} disabled={isConnecting} className="gap-2" data-testid="button-dashboard-connect">
              <Wallet className="h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const recentScans = scans?.slice(0, 5) || [];
  const recentPayments = payments?.slice(0, 3) || [];
  const activePermissions = permissions?.filter(p => p.isActive) || [];

  const totalScans = scans?.length || 0;
  const completedScans = scans?.filter(s => s.status === "completed").length || 0;
  const totalRecords = records?.length || 0;
  const totalSpent = payments?.reduce((acc, p) => acc + parseFloat(p.amount), 0) || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Patient Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {formatAddress(wallet.address!)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/scan">
            <Button className="gap-2" data-testid="button-new-scan">
              <Plus className="h-4 w-4" />
              New Scan
            </Button>
          </Link>
          <Link href="/records">
            <Button variant="outline" className="gap-2" data-testid="button-view-records">
              <FileText className="h-4 w-4" />
              View Records
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Scans</p>
                {scansLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">{totalScans}</p>
                )}
              </div>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Activity className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Medical Records</p>
                {recordsLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">{totalRecords}</p>
                )}
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Permissions</p>
                {permissionsLoading ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">{activePermissions.length}</p>
                )}
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                {paymentsLoading ? (
                  <Skeleton className="h-8 w-24 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">{totalSpent.toFixed(4)} ETH</p>
                )}
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <SiEthereum className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Scans */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Recent Scans</CardTitle>
              <CardDescription>Your latest medical image analyses</CardDescription>
            </div>
            <Link href="/scan">
              <Button variant="ghost" size="sm" className="gap-1">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {scansLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                    <Skeleton className="h-6 w-20" />
                  </div>
                ))}
              </div>
            ) : recentScans.length > 0 ? (
              <div className="space-y-4">
                {recentScans.map((scan) => (
                  <div key={scan.id} className="flex items-center gap-4 p-3 rounded-lg hover-elevate border border-transparent hover:border-border">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Activity className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{scan.scanType}</p>
                      <p className="text-sm text-muted-foreground">
                        {scan.aiDiagnosis || "Analysis pending..."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {scan.status === "completed" ? (
                        <Badge variant="secondary" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Completed
                        </Badge>
                      ) : scan.status === "analyzing" ? (
                        <Badge variant="outline" className="gap-1">
                          <Clock className="h-3 w-3" />
                          Analyzing
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Pending
                        </Badge>
                      )}
                      {scan.confidenceScore && (
                        <Badge variant="secondary">
                          {parseFloat(scan.confidenceScore).toFixed(1)}%
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="h-16 w-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <Activity className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">No scans yet</p>
                <Link href="/scan">
                  <Button size="sm" className="gap-2" data-testid="button-first-scan">
                    <Plus className="h-4 w-4" />
                    Upload Your First Scan
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & Payments */}
        <div className="space-y-6">
          {/* Wallet Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Wallet</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Address</span>
                <span className="font-mono text-sm">{formatAddress(wallet.address!)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Balance</span>
                <span className="font-medium">{parseFloat(wallet.balance || "0").toFixed(4)} ETH</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Network</span>
                <Badge variant="outline">{wallet.chainName}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Recent Payments */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle className="text-base">Recent Payments</CardTitle>
              <Link href="/payments">
                <Button variant="ghost" size="sm" className="h-8 gap-1">
                  View All
                  <ArrowUpRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {paymentsLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentPayments.length > 0 ? (
                <div className="space-y-3">
                  {recentPayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <SiEthereum className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{payment.amount} {payment.currency}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={payment.status === "completed" ? "secondary" : "outline"}>
                        {payment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No payments yet
                </p>
              )}
            </CardContent>
          </Card>

          {/* Data Access */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle className="text-base">Data Access Control</CardTitle>
              <Link href="/records">
                <Button variant="ghost" size="sm" className="h-8 gap-1">
                  Manage
                  <ArrowUpRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Viewers</span>
                  </div>
                  <Badge variant="secondary">{activePermissions.filter(p => p.permissionLevel === "view").length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Full Access</span>
                  </div>
                  <Badge variant="secondary">{activePermissions.filter(p => p.permissionLevel === "full").length}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
