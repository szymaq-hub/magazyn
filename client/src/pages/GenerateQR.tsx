import { useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { generateSKU, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Printer } from "lucide-react";

export default function GenerateQR() {
  const { addItem } = useStore();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "KIDS">("MALE");
  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  
  const [generatedCodes, setGeneratedCodes] = useState<{sku: string}[]>([]);

  const handleGenerate = () => {
    if (!name || !colors || !sizes) {
      toast({ title: "Błąd", description: "Wypełnij wszystkie pola", variant: "destructive" });
      return;
    }

    const colorList = colors.split(',').map(c => c.trim()).filter(c => c);
    const sizeList = sizes.split(',').map(s => s.trim()).filter(s => s);
    const newCodes = [];

    for (const c of colorList) {
        for (const s of sizeList) {
            const sku = generateSKU(name, gender, c, s);
            newCodes.push({ sku });
            
            // Auto add to DB with 0 quantity if not exists (handled by addItem logic usually, but here we just ensure it's in the system)
            // The addItem implementation in store currently adds duplicates if we aren't careful, 
            // but let's check store implementation again. 
            // store.ts: "if (existing) { update... } else { items: [...state.items, newItem] }"
            // So we can safely call addItem with 0 quantity.
            
            addItem({
                sku,
                name,
                gender,
                color: c.toUpperCase(),
                size: s.toUpperCase(),
                quantity: 0,
                purchasePrice: 0
            });
        }
    }

    setGeneratedCodes(newCodes);
    toast({ title: "Wygenerowano", description: `Utworzono ${newCodes.length} kodów QR` });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex justify-between items-center no-print">
         <h2 className="text-2xl font-bold tracking-tight text-primary">Generator QR</h2>
         {generatedCodes.length > 0 && (
            <Button onClick={handlePrint} variant="outline">
                <Printer className="mr-2 h-4 w-4" /> Drukuj
            </Button>
         )}
      </div>

      <Card className="no-print border-primary/20">
        <CardHeader>
          <CardTitle>Konfiguracja serii</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="name">Nazwa Produktu</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="np. KOSZULA" />
            </div>
            
            <div className="space-y-2">
                <Label>Płeć</Label>
                <Select value={gender} onValueChange={(v: any) => setGender(v)}>
                <SelectTrigger>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="MALE">Męski</SelectItem>
                    <SelectItem value="FEMALE">Damski</SelectItem>
                    <SelectItem value="KIDS">Dziecięcy</SelectItem>
                </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="colors">Kolory (po przecinku)</Label>
                    <Input id="colors" value={colors} onChange={(e) => setColors(e.target.value)} placeholder="RED, BLUE, BLACK" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sizes">Rozmiary (po przecinku)</Label>
                    <Input id="sizes" value={sizes} onChange={(e) => setSizes(e.target.value)} placeholder="S, M, L, XL" />
                </div>
            </div>

            <Button onClick={handleGenerate} className="w-full mt-4">Generuj Kody</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 print:grid-cols-4 print:gap-2">
        {generatedCodes.map((code) => (
            <div key={code.sku} className="flex flex-col items-center p-4 border rounded bg-white text-black print:break-inside-avoid">
                <QRCodeCanvas value={code.sku} size={120} />
                <span className="text-[10px] font-mono mt-2 text-center font-bold break-all leading-tight">
                    {code.sku}
                </span>
            </div>
        ))}
      </div>
      
      <style>{`
        @media print {
            .no-print { display: none; }
            body { background: white; color: black; }
            #root { padding: 0; }
        }
      `}</style>
    </div>
  );
}
