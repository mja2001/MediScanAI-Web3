import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useWallet } from "@/context/WalletContext";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Activity,
  Shield,
  Zap,
  Brain,
  Eye,
  Heart,
  Lock,
  Globe,
  Wallet,
  FileCheck,
  ArrowRight,
  CheckCircle,
  Upload,
  FileSearch,
  ClipboardCheck,
  Users,
} from "lucide-react";
import { SiEthereum, SiIpfs } from "react-icons/si";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function Landing() {
  const { wallet, connect, isConnecting } = useWallet();

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Diagnostics",
      description: "Deep learning models analyze medical images with 94%+ accuracy for early disease detection.",
    },
    {
      icon: SiIpfs,
      title: "Decentralized Storage",
      description: "Medical records stored on IPFS with blockchain-verified integrity and patient control.",
    },
    {
      icon: Lock,
      title: "Patient Data Sovereignty",
      description: "You own your medical data. Grant and revoke access using smart contracts.",
    },
    {
      icon: SiEthereum,
      title: "Crypto Payments",
      description: "Pay for diagnostics with ETH, USDC, or USDT on Ethereum and Polygon networks.",
    },
    {
      icon: Shield,
      title: "HIPAA Compliant",
      description: "Enterprise-grade security with end-to-end encryption and audit trails.",
    },
    {
      icon: FileCheck,
      title: "NFT Certificates",
      description: "Verified diagnostic reports as NFTs for immutable proof of medical history.",
    },
  ];

  const scanTypes = [
    { icon: Heart, name: "Chest X-Ray", accuracy: "94.2%", description: "Pneumonia, TB, COVID-19, lung cancer" },
    { icon: Eye, name: "Retinal Scan", accuracy: "93.5%", description: "Diabetic retinopathy detection" },
    { icon: Activity, name: "Skin Lesion", accuracy: "91.8%", description: "Melanoma, carcinoma identification" },
  ];

  const steps = [
    { icon: Upload, title: "Upload Medical Image", description: "Securely upload your X-ray, CT, MRI, or retinal scan" },
    { icon: Brain, title: "AI Analysis", description: "Our deep learning models analyze in under 30 seconds" },
    { icon: FileSearch, title: "Get Detailed Report", description: "Receive findings with heatmaps and confidence scores" },
    { icon: ClipboardCheck, title: "Blockchain Record", description: "Report stored on IPFS with blockchain verification" },
  ];

  const stats = [
    { value: "1M+", label: "Scans Analyzed" },
    { value: "94.2%", label: "Detection Accuracy" },
    { value: "<30s", label: "Analysis Time" },
    { value: "500+", label: "Healthcare Centers" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 blockchain-grid opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="max-w-4xl mx-auto text-center space-y-8"
          >
            <motion.div variants={fadeInUp}>
              <Badge variant="secondary" className="mb-4 px-4 py-1.5">
                <Zap className="h-3 w-3 mr-1" />
                Powered by Web3 Technology
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-6xl font-bold tracking-tight"
            >
              The Second Pair of Eyes{" "}
              <span className="gradient-text">That Never Sleeps</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              MediScan AI analyzes medical images with 94%+ accuracy, providing rapid disease detection 
              that&apos;s accessible, affordable, and available 24/7—secured by blockchain technology.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {wallet.isConnected ? (
                <Link href="/scan">
                  <Button size="lg" className="gap-2" data-testid="button-start-scan">
                    Start Free Analysis
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button
                  size="lg"
                  onClick={connect}
                  disabled={isConnecting}
                  className="gap-2"
                  data-testid="button-hero-connect"
                >
                  <Wallet className="h-4 w-4" />
                  {isConnecting ? "Connecting..." : "Connect Wallet to Start"}
                </Button>
              )}
              <Link href="/dashboard">
                <Button size="lg" variant="outline" data-testid="button-view-dashboard">
                  View Dashboard
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} className="flex items-center justify-center gap-6 pt-8 flex-wrap">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* AI Analysis Demo */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Badge variant="outline">Core Capabilities</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">
                Advanced Medical Image Analysis
              </h2>
              <p className="text-muted-foreground text-lg">
                Powered by cutting-edge deep learning models trained on millions of medical images,
                our AI provides rapid, accurate disease detection across multiple imaging modalities.
              </p>
              
              <div className="space-y-4">
                {scanTypes.map((scan) => (
                  <Card key={scan.name} className="hover-elevate">
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <scan.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{scan.name}</h3>
                          <Badge variant="secondary">{scan.accuracy}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{scan.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="relative">
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="aspect-square bg-gradient-to-br from-primary/20 via-primary/10 to-transparent flex items-center justify-center">
                    <div className="text-center space-y-4 p-8">
                      <div className="h-24 w-24 mx-auto rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
                        <Brain className="h-12 w-12 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <Badge variant="outline" className="animate-pulse">Analyzing...</Badge>
                        <p className="text-sm text-muted-foreground">AI Confidence: 94.2%</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="absolute -bottom-4 -right-4 bg-card border border-border rounded-lg p-4 shadow-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium">No abnormalities detected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="mb-4">Web3 Features</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Decentralized Healthcare at Your Fingertips
            </h2>
            <p className="text-muted-foreground text-lg">
              Combining AI diagnostics with blockchain technology for secure, 
              patient-controlled medical records and transparent payments.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover-elevate">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="mb-4">Simple Process</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How MediScan AI Works
            </h2>
            <p className="text-muted-foreground text-lg">
              Get accurate medical image analysis in four simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <Card className="h-full text-center">
                  <CardContent className="pt-8 pb-6">
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                        {index + 1}
                      </div>
                    </div>
                    <div className="h-16 w-16 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <step.icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
            <CardContent className="py-12 text-center">
              <div className="max-w-2xl mx-auto space-y-6">
                <h2 className="text-3xl md:text-4xl font-bold">
                  Ready to Transform Your Medical Diagnostics?
                </h2>
                <p className="text-muted-foreground text-lg">
                  Join 500+ healthcare centers already using MediScan AI to provide 
                  faster, more accurate diagnostics to their patients.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  {wallet.isConnected ? (
                    <Link href="/scan">
                      <Button size="lg" className="gap-2" data-testid="button-cta-scan">
                        Start Free Analysis
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      size="lg"
                      onClick={connect}
                      disabled={isConnecting}
                      className="gap-2"
                      data-testid="button-cta-connect"
                    >
                      <Wallet className="h-4 w-4" />
                      Get Started Free
                    </Button>
                  )}
                </div>
                <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground pt-4">
                  <span className="flex items-center gap-1">
                    <Shield className="h-4 w-4" />
                    HIPAA Compliant
                  </span>
                  <span className="flex items-center gap-1">
                    <Lock className="h-4 w-4" />
                    End-to-End Encrypted
                  </span>
                  <span className="flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    Available Worldwide
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
