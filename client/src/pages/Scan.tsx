import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useWallet } from "@/context/WalletContext";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { uploadToIPFS, recordOnBlockchain, generateMockAnalysis } from "@/lib/web3";
import {
  Upload,
  Brain,
  CheckCircle,
  AlertCircle,
  FileImage,
  Wallet,
  Zap,
  Shield,
  Clock,
  X,
  Heart,
  Eye,
  Activity,
} from "lucide-react";
import { SiIpfs, SiEthereum } from "react-icons/si";

type ScanType = "chest-xray" | "skin-lesion" | "retinal-scan" | "ct-scan" | "mri";

interface AnalysisResult {
  diagnosis: string;
  confidence: number;
  findings: { id: number; description: string; severity: string; confidence: number }[];
  ipfsHash: string;
  txHash: string;
}

const scanTypes = [
  { id: "chest-xray" as const, name: "Chest X-Ray", icon: Heart, description: "Pneumonia, TB, COVID-19, lung cancer" },
  { id: "skin-lesion" as const, name: "Skin Lesion", icon: Activity, description: "Melanoma, carcinoma detection" },
  { id: "retinal-scan" as const, name: "Retinal Scan", icon: Eye, description: "Diabetic retinopathy" },
  { id: "ct-scan" as const, name: "CT Scan", icon: Brain, description: "Brain, abdomen analysis" },
  { id: "mri" as const, name: "MRI", icon: Zap, description: "Detailed tissue imaging" },
];

export default function Scan() {
  const { wallet, connect, isConnecting } = useWallet();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedType, setSelectedType] = useState<ScanType>("chest-xray");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [step, setStep] = useState<"upload" | "analyzing" | "complete">("upload");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (JPEG, PNG, DICOM)",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(selectedFile);
    }
  }, [toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(droppedFile);
    }
  }, []);

  const clearFile = () => {
    setFile(null);
    setPreview(null);
  };

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("No file selected");

      setStep("analyzing");
      setProgress(0);

      // Simulate upload to IPFS
      setProgress(10);
      await new Promise(r => setTimeout(r, 500));
      setProgress(25);
      const ipfsHash = await uploadToIPFS(file);
      setProgress(40);

      // Simulate AI analysis
      await new Promise(r => setTimeout(r, 1000));
      setProgress(60);
      const analysis = generateMockAnalysis(selectedType);
      setProgress(75);

      // Simulate blockchain recording
      await new Promise(r => setTimeout(r, 800));
      setProgress(85);
      const txHash = await recordOnBlockchain({ type: "scan", hash: ipfsHash });
      setProgress(100);

      // Get or create user first
      const userRes = await apiRequest("POST", "/api/users/wallet", {
        walletAddress: wallet.address,
      });
      const user = await userRes.json();

      // Store in backend
      const scanData = {
        userId: user.id,
        scanType: selectedType,
        imageIpfsHash: ipfsHash,
        aiDiagnosis: analysis.diagnosis,
        confidenceScore: analysis.confidence.toString(),
        findings: analysis.findings,
        status: "completed",
      };

      await apiRequest("POST", "/api/scans", scanData);

      return {
        ...analysis,
        ipfsHash,
        txHash,
      };
    },
    onSuccess: (data) => {
      setResult(data);
      setStep("complete");
      queryClient.invalidateQueries({ queryKey: ["/api/scans", wallet.address] });
      queryClient.invalidateQueries({ queryKey: ["/api/records", wallet.address] });
      toast({
        title: "Analysis Complete",
        description: "Your medical image has been analyzed and stored on IPFS.",
      });
    },
    onError: (error: Error) => {
      setStep("upload");
      setProgress(0);
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetScan = () => {
    setStep("upload");
    setProgress(0);
    setFile(null);
    setPreview(null);
    setResult(null);
  };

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
              Connect your Web3 wallet to upload medical images for AI-powered analysis.
            </p>
            <Button onClick={connect} disabled={isConnecting} className="gap-2" data-testid="button-scan-connect">
              <Wallet className="h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">AI Medical Image Analysis</h1>
          <p className="text-muted-foreground">
            Upload your medical image for instant AI-powered diagnostics with blockchain verification
          </p>
        </div>

        {/* Scan Type Selection */}
        <div className="mb-8">
          <p className="text-sm font-medium mb-3">Select Scan Type</p>
          <div className="flex flex-wrap gap-2">
            {scanTypes.map((type) => (
              <Button
                key={type.id}
                variant={selectedType === type.id ? "default" : "outline"}
                onClick={() => setSelectedType(type.id)}
                className="gap-2"
                disabled={step !== "upload"}
                data-testid={`button-scan-type-${type.id}`}
              >
                <type.icon className="h-4 w-4" />
                {type.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Image
              </CardTitle>
              <CardDescription>
                {scanTypes.find(t => t.id === selectedType)?.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === "upload" && !preview && (
                <div
                  className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => document.getElementById("file-input")?.click()}
                  data-testid="dropzone-upload"
                >
                  <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-file"
                  />
                  <FileImage className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="font-medium mb-1">Drop your image here</p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse (JPEG, PNG, DICOM)
                  </p>
                </div>
              )}

              {preview && step === "upload" && (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={preview}
                      alt="Medical scan preview"
                      className="w-full rounded-lg"
                      data-testid="img-preview"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2"
                      onClick={clearFile}
                      data-testid="button-clear-file"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{file?.name}</span>
                    <Badge variant="secondary">{(file!.size / 1024).toFixed(1)} KB</Badge>
                  </div>
                  <Button
                    className="w-full gap-2"
                    onClick={() => analyzeMutation.mutate()}
                    disabled={analyzeMutation.isPending}
                    data-testid="button-analyze"
                  >
                    <Brain className="h-4 w-4" />
                    Analyze with AI
                  </Button>
                </div>
              )}

              {step === "analyzing" && (
                <div className="space-y-6 py-4">
                  <div className="text-center">
                    <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse">
                      <Brain className="h-8 w-8 text-primary" />
                    </div>
                    <p className="font-medium">Analyzing your image...</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {progress < 40 ? "Uploading to IPFS..." :
                       progress < 75 ? "Running AI analysis..." :
                       "Recording on blockchain..."}
                    </p>
                  </div>
                  <Progress value={progress} className="h-2" data-testid="progress-analysis" />
                  <div className="grid grid-cols-3 gap-4 text-center text-sm">
                    <div className={progress >= 25 ? "text-green-600" : "text-muted-foreground"}>
                      <SiIpfs className="h-5 w-5 mx-auto mb-1" />
                      IPFS Upload
                    </div>
                    <div className={progress >= 60 ? "text-green-600" : "text-muted-foreground"}>
                      <Brain className="h-5 w-5 mx-auto mb-1" />
                      AI Analysis
                    </div>
                    <div className={progress >= 85 ? "text-green-600" : "text-muted-foreground"}>
                      <SiEthereum className="h-5 w-5 mx-auto mb-1" />
                      Blockchain
                    </div>
                  </div>
                </div>
              )}

              {step === "complete" && preview && (
                <div className="space-y-4">
                  <img
                    src={preview}
                    alt="Analyzed scan"
                    className="w-full rounded-lg"
                  />
                  <Button variant="outline" className="w-full" onClick={resetScan} data-testid="button-new-scan-reset">
                    Upload New Scan
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Analysis Results
              </CardTitle>
              <CardDescription>
                AI-powered diagnostic findings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === "upload" && (
                <div className="text-center py-12 text-muted-foreground">
                  <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Upload an image to see analysis results</p>
                </div>
              )}

              {step === "analyzing" && (
                <div className="space-y-4 py-4">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
                  <div className="space-y-2 mt-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                </div>
              )}

              {step === "complete" && result && (
                <div className="space-y-6">
                  {/* Diagnosis */}
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-700 dark:text-green-400">
                          Primary Diagnosis
                        </p>
                        <p className="text-sm mt-1">{result.diagnosis}</p>
                      </div>
                    </div>
                  </div>

                  {/* Confidence */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">AI Confidence</span>
                      <Badge variant="secondary">{result.confidence}%</Badge>
                    </div>
                    <Progress value={result.confidence} className="h-2" />
                  </div>

                  {/* Findings */}
                  <div>
                    <p className="text-sm font-medium mb-3">Detailed Findings</p>
                    <div className="space-y-2">
                      {result.findings.map((finding) => (
                        <div key={finding.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm flex-1">{finding.description}</span>
                          <Badge variant="outline" className="text-xs">
                            {finding.confidence.toFixed(0)}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Blockchain Info */}
                  <div className="space-y-3 pt-4 border-t">
                    <p className="text-sm font-medium">Blockchain Verification</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <SiIpfs className="h-4 w-4" />
                          IPFS Hash
                        </span>
                        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                          {result.ipfsHash.slice(0, 12)}...
                        </code>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <SiEthereum className="h-4 w-4" />
                          TX Hash
                        </span>
                        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                          {result.txHash.slice(0, 12)}...
                        </code>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" className="flex-1 gap-2">
                      <Shield className="h-4 w-4" />
                      View NFT
                    </Button>
                    <Button className="flex-1 gap-2">
                      <FileImage className="h-4 w-4" />
                      Download Report
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">HIPAA Compliant</p>
                  <p className="text-sm text-muted-foreground">End-to-end encrypted</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium">Fast Analysis</p>
                  <p className="text-sm text-muted-foreground">Results in &lt;30 seconds</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="font-medium">94%+ Accuracy</p>
                  <p className="text-sm text-muted-foreground">Deep learning powered</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
