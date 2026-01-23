import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWallet } from "@/context/WalletContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { formatAddress } from "@/lib/web3";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Shield,
  Wallet,
  Plus,
  Lock,
  Eye,
  Share2,
  Trash2,
  Clock,
  CheckCircle,
  ExternalLink,
  Users,
  Key,
} from "lucide-react";
import { SiIpfs, SiEthereum } from "react-icons/si";
import type { MedicalRecord, AccessPermission } from "@shared/schema";

export default function Records() {
  const { wallet, connect, isConnecting } = useWallet();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [grantDialogOpen, setGrantDialogOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [grantAddress, setGrantAddress] = useState("");
  const [grantName, setGrantName] = useState("");
  const [permissionLevel, setPermissionLevel] = useState("view");

  const { data: records, isLoading: recordsLoading } = useQuery<MedicalRecord[]>({
    queryKey: ["/api/records", wallet.address],
    queryFn: async () => {
      const res = await fetch(`/api/records?walletAddress=${wallet.address}`);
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

  const grantAccessMutation = useMutation({
    mutationFn: async () => {
      if (!selectedRecordId || !grantAddress) throw new Error("Invalid input");
      return apiRequest("POST", "/api/permissions", {
        recordId: selectedRecordId,
        ownerId: wallet.address,
        grantedToAddress: grantAddress,
        grantedToName: grantName || undefined,
        permissionLevel,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/permissions", wallet.address] });
      setGrantDialogOpen(false);
      setGrantAddress("");
      setGrantName("");
      setSelectedRecordId(null);
      toast({
        title: "Access Granted",
        description: "The permission has been recorded on the blockchain.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to grant access",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const revokeAccessMutation = useMutation({
    mutationFn: async (permissionId: string) => {
      return apiRequest("PATCH", `/api/permissions/${permissionId}`, {
        isActive: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/permissions", wallet.address] });
      toast({
        title: "Access Revoked",
        description: "The permission has been revoked.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to revoke access",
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
              Connect your Web3 wallet to view and manage your medical records.
            </p>
            <Button onClick={connect} disabled={isConnecting} className="gap-2" data-testid="button-records-connect">
              <Wallet className="h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activePermissions = permissions?.filter(p => p.isActive) || [];
  const revokedPermissions = permissions?.filter(p => !p.isActive) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Medical Records</h1>
          <p className="text-muted-foreground">
            Manage your decentralized medical records with full data sovereignty
          </p>
        </div>
      </div>

      <Tabs defaultValue="records" className="space-y-6">
        <TabsList>
          <TabsTrigger value="records" className="gap-2" data-testid="tab-records">
            <FileText className="h-4 w-4" />
            Records
          </TabsTrigger>
          <TabsTrigger value="access" className="gap-2" data-testid="tab-access">
            <Shield className="h-4 w-4" />
            Access Control
          </TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="space-y-6">
          {recordsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-3 w-48 mb-4" />
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : records && records.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {records.map((record) => (
                <Card key={record.id} className="hover-elevate">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{record.title}</CardTitle>
                          <Badge variant="outline" className="mt-1">{record.recordType}</Badge>
                        </div>
                      </div>
                      {record.isEncrypted && (
                        <Lock className="h-4 w-4 text-green-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {record.description && (
                      <p className="text-sm text-muted-foreground">{record.description}</p>
                    )}
                    
                    {record.ipfsHash && (
                      <div className="flex items-center gap-2 text-xs">
                        <SiIpfs className="h-4 w-4 text-primary" />
                        <code className="bg-muted px-2 py-1 rounded font-mono">
                          {record.ipfsHash.slice(0, 16)}...
                        </code>
                      </div>
                    )}

                    {record.blockchainTxHash && (
                      <div className="flex items-center gap-2 text-xs">
                        <SiEthereum className="h-4 w-4 text-primary" />
                        <code className="bg-muted px-2 py-1 rounded font-mono">
                          {record.blockchainTxHash.slice(0, 16)}...
                        </code>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1 gap-1">
                        <Eye className="h-3 w-3" />
                        View
                      </Button>
                      <Dialog open={grantDialogOpen && selectedRecordId === record.id} onOpenChange={(open) => {
                        setGrantDialogOpen(open);
                        if (open) setSelectedRecordId(record.id);
                      }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="flex-1 gap-1" data-testid={`button-share-${record.id}`}>
                            <Share2 className="h-3 w-3" />
                            Share
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Grant Access</DialogTitle>
                            <DialogDescription>
                              Share this record with a healthcare provider or another wallet address.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="address">Wallet Address</Label>
                              <Input
                                id="address"
                                placeholder="0x..."
                                value={grantAddress}
                                onChange={(e) => setGrantAddress(e.target.value)}
                                data-testid="input-grant-address"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="name">Name (Optional)</Label>
                              <Input
                                id="name"
                                placeholder="Dr. Smith"
                                value={grantName}
                                onChange={(e) => setGrantName(e.target.value)}
                                data-testid="input-grant-name"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Permission Level</Label>
                              <Select value={permissionLevel} onValueChange={setPermissionLevel}>
                                <SelectTrigger data-testid="select-permission">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="view">View Only</SelectItem>
                                  <SelectItem value="full">Full Access</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setGrantDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button
                              onClick={() => grantAccessMutation.mutate()}
                              disabled={grantAccessMutation.isPending || !grantAddress}
                              data-testid="button-confirm-grant"
                            >
                              {grantAccessMutation.isPending ? "Granting..." : "Grant Access"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <div className="h-16 w-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No Records Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Your medical records will appear here after analysis
                </p>
                <Button className="gap-2" data-testid="button-upload-first">
                  <Plus className="h-4 w-4" />
                  Upload Your First Scan
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="access" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Active Permissions
              </CardTitle>
              <CardDescription>
                People and organizations with access to your medical records
              </CardDescription>
            </CardHeader>
            <CardContent>
              {permissionsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : activePermissions.length > 0 ? (
                <div className="space-y-3">
                  {activePermissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {permission.grantedToName || formatAddress(permission.grantedToAddress)}
                          </p>
                          <p className="text-sm text-muted-foreground font-mono">
                            {permission.grantedToAddress.slice(0, 20)}...
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={permission.permissionLevel === "full" ? "default" : "secondary"}>
                          {permission.permissionLevel === "full" ? (
                            <><Key className="h-3 w-3 mr-1" /> Full Access</>
                          ) : (
                            <><Eye className="h-3 w-3 mr-1" /> View Only</>
                          )}
                        </Badge>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => revokeAccessMutation.mutate(permission.id)}
                          disabled={revokeAccessMutation.isPending}
                          data-testid={`button-revoke-${permission.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    No active permissions. Your records are private.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {revokedPermissions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  Revoked Permissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {revokedPermissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center justify-between p-4 rounded-lg border opacity-60"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                          <Users className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {permission.grantedToName || formatAddress(permission.grantedToAddress)}
                          </p>
                          <p className="text-sm text-muted-foreground font-mono">
                            {permission.grantedToAddress.slice(0, 20)}...
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">Revoked</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="bg-gradient-to-r from-primary/5 to-transparent border-primary/20">
            <CardContent className="py-6">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Your Data, Your Control</h3>
                  <p className="text-sm text-muted-foreground">
                    All access permissions are recorded on the blockchain, providing an immutable audit trail.
                    You can grant or revoke access at any time, and all changes are cryptographically verified.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
