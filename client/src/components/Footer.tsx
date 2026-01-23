import { Link } from "wouter";
import { Stethoscope, Shield, Database, Cpu } from "lucide-react";
import { SiEthereum, SiIpfs } from "react-icons/si";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                <Stethoscope className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">
                MediScan<span className="text-primary">AI</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Democratizing healthcare diagnostics through AI-powered medical image analysis
              with Web3 technology for secure, patient-controlled medical records.
            </p>
            <div className="flex items-center gap-3 text-muted-foreground">
              <SiEthereum className="h-5 w-5" />
              <SiIpfs className="h-5 w-5" />
              <Shield className="h-5 w-5" />
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Platform</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/scan" className="hover:text-foreground transition-colors">
                  AI Diagnostics
                </Link>
              </li>
              <li>
                <Link href="/records" className="hover:text-foreground transition-colors">
                  Medical Records
                </Link>
              </li>
              <li>
                <Link href="/payments" className="hover:text-foreground transition-colors">
                  Crypto Payments
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-foreground transition-colors">
                  Patient Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Technology</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Cpu className="h-4 w-4" />
                Deep Learning AI
              </li>
              <li className="flex items-center gap-2">
                <SiEthereum className="h-4 w-4" />
                Ethereum/Polygon
              </li>
              <li className="flex items-center gap-2">
                <SiIpfs className="h-4 w-4" />
                IPFS Storage
              </li>
              <li className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                Encrypted Records
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Security</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>HIPAA Compliant</li>
              <li>End-to-End Encryption</li>
              <li>Patient Data Sovereignty</li>
              <li>Decentralized Storage</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>MediScan AI All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-foreground transition-colors">HIPAA Notice</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
