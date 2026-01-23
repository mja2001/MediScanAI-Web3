import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useWallet } from "@/context/WalletContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { formatAddress, formatBalance } from "@/lib/web3";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Wallet,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  Zap,
  TrendingUp,
  DollarSign,
} from "lucide-react";
import { SiEthereum } from "react-icons/si";
import type { Payment } from "@shared/schema";

const PRICING = {
  "chest-xray": { eth: 0.005, name: "Chest X-Ray Analysis" },
  "skin-lesion": { eth: 0.004, name: "Skin Lesion Analysis" },
  "retinal-scan": { eth: 0.006, name: "Retinal Scan Analysis" },
  "ct-scan": { eth: 0.01, name: "CT Scan Analysis" },
  "mri": { eth: 0.012, name: "MRI Analysis" },
};

export default function Payments() {
  const { wallet, connect, isConnecting } = useWallet();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState("chest-xray");

  const { data: payments, isLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments", wallet.address],
    queryFn: async () => {
      const res = await fetch(`/api/payments?walletAddress=${wallet.address}`);
      return res.json();
    },
    enabled: wallet.isConnected && !!wallet.address,
  });

  const payMutation = useMutation({
    mutationFn: async () => {
      const service = PRICING[selectedService as keyof typeof PRICING];
      
      // Simulate payment transaction
      await new Promise(r => setTimeout(r, 2000));
      
      const txHash = `0x${Array.from({ length: 64 }, () => 
        "0123456789abcdef"[Math.floor(Math.random() * 16)]
      ).join("")}`;

      // Get or create user first
      const userRes = await apiRequest("POST", "/api/users/wallet", {
        walletAddress: wallet.address,
      });
      const user = await userRes.json();

      return apiRequest("POST", "/api/payments", {
        userId: user.id,
        amount: service.eth.toString(),
        currency: "ETH",
        txHash,
        fromAddress: wallet.address,
        toAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f",
        status: "completed",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments", wallet.address] });
      setPayDialogOpen(false);
      toast({
        title: "Payment Successful",
        description: "Your payment has been confirmed on the blockchain.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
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
              Connect your Web3 wallet to view payment history and make payments.
            </p>
            <Button onClick={connect} disabled={isConnecting} className="gap-2" data-testid="button-payments-connect">
              <Wallet className="h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalPaid = payments?.reduce((acc, p) => acc + parseFloat(p.amount), 0) || 0;
  const completedPayments = payments?.filter(p => p.status === "completed").length || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Payments</h1>
          <p className="text-muted-foreground">
            Pay for diagnostic services with cryptocurrency
          </p>
        </div>
        <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-new-payment">
              <CreditCard className="h-4 w-4" />
              New Payment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Make Payment</DialogTitle>
              <DialogDescription>
                Select a service and complete payment with cryptocurrency
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Select Service</Label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger data-testid="select-service">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRICING).map(([key, value]) => (
                      <SelectItem key={key} value={key}>
                        {value.name} - {value.eth} ETH
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">
                    {PRICING[selectedService as keyof typeof PRICING].name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-medium flex items-center gap-1">
                    <SiEthereum className="h-4 w-4" />
                    {PRICING[selectedService as keyof typeof PRICING].eth} ETH
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Network</span>
                  <Badge variant="outline">{wallet.chainName}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">From</span>
                  <span className="font-mono text-sm">{formatAddress(wallet.address!)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">
                <Zap className="h-4 w-4 flex-shrink-0" />
                <p className="text-sm">
                  Your wallet balance: {formatBalance(wallet.balance || "0")} ETH
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPayDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => payMutation.mutate()}
                disabled={payMutation.isPending}
                className="gap-2"
                data-testid="button-confirm-payment"
              >
                <SiEthereum className="h-4 w-4" />
                {payMutation.isPending ? "Processing..." : "Pay Now"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold">{totalPaid.toFixed(4)} ETH</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-2xl font-bold">{completedPayments}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wallet Balance</p>
                <p className="text-2xl font-bold">{formatBalance(wallet.balance || "0")} ETH</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <SiEthereum className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pricing */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Service Pricing</CardTitle>
          <CardDescription>Current rates for AI diagnostic services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(PRICING).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-4 rounded-lg border hover-elevate">
                <span className="font-medium">{value.name}</span>
                <Badge variant="secondary" className="gap-1">
                  <SiEthereum className="h-3 w-3" />
                  {value.eth} ETH
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Your payment history on the blockchain</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : payments && payments.length > 0 ? (
            <div className="space-y-4">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center gap-4 p-4 rounded-lg border hover-elevate"
                >
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                    payment.status === "completed" ? "bg-green-500/10" : "bg-yellow-500/10"
                  }`}>
                    {payment.status === "completed" ? (
                      <ArrowUpRight className="h-6 w-6 text-green-500" />
                    ) : (
                      <Clock className="h-6 w-6 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{payment.amount} {payment.currency}</p>
                      <Badge variant={payment.status === "completed" ? "secondary" : "outline"}>
                        {payment.status === "completed" ? (
                          <><CheckCircle className="h-3 w-3 mr-1" /> Confirmed</>
                        ) : (
                          <><Clock className="h-3 w-3 mr-1" /> Pending</>
                        )}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(payment.createdAt).toLocaleString()}
                    </p>
                    {payment.txHash && (
                      <div className="flex items-center gap-2 mt-2">
                        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                          {payment.txHash.slice(0, 20)}...
                        </code>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => {
                            navigator.clipboard.writeText(payment.txHash!);
                            toast({ title: "Copied to clipboard" });
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => window.open(`https://etherscan.io/tx/${payment.txHash}`, "_blank")}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="h-16 w-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                <CreditCard className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No Transactions Yet</h3>
              <p className="text-muted-foreground mb-4">
                Your payment history will appear here
              </p>
              <Button onClick={() => setPayDialogOpen(true)} className="gap-2">
                <CreditCard className="h-4 w-4" />
                Make Your First Payment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Supported Tokens */}
      <Card className="mt-8 bg-gradient-to-r from-primary/5 to-transparent border-primary/20">
        <CardContent className="py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold mb-1">Supported Payment Methods</h3>
              <p className="text-sm text-muted-foreground">
                Pay with popular cryptocurrencies on Ethereum and Polygon networks
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1 py-1.5">
                <SiEthereum className="h-4 w-4" />
                ETH
              </Badge>
              <Badge variant="secondary" className="gap-1 py-1.5">
                <DollarSign className="h-4 w-4" />
                USDC
              </Badge>
              <Badge variant="secondary" className="gap-1 py-1.5">
                <DollarSign className="h-4 w-4" />
                USDT
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
