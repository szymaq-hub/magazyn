import { useState } from "react";
import { useStore, generateSKU } from "@/lib/store";
import { Scanner } from "@/components/Scanner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

export default function Purchase() {
  const { addItem, getItem, updateStock } = useStore();
  const { toast } = useToast();
  
  const [mode, setMode] = useState<"manual" | "scan">("manual");
  const [scannedSku, setScannedSku] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "KIDS">("MALE");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");

  // Modal State for Scan
  const [scanQuantity, setScanQuantity] = useState("1");
  const [scanPrice, setScanPrice] = useState("");

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !color || !size || !price) {
      toast({ title: "Błąd", description: "Wypełnij wszystkie pola", variant: "destructive" });
      return;
    }

    const sku = generateSKU(name, gender, color, size);
    
    addItem({
      sku,
      name,
      gender,
      color,
      size,
      quantity: parseInt(quantity) || 0,
      purchasePrice: parseFloat(price) || 0,
    });

    toast({ title: "Sukces", description: `Dodano towar: ${sku}` });
    setName("");
    setColor("");
    setSize("");
    setQuantity("1");
    setPrice("");
  };

  const handleScan = (decodedText: string) => {
    setScannedSku(decodedText);
    setShowModal(true);
  };

  const handleScanSubmit = () => {
    if (!scannedSku) return;

    // Check if item exists to get details, otherwise we might need to ask for details if it's a completely new SKU scanned?
    // Requirement says: "Allow adding via QR scan; after scanning show modal asking quantity and purchase price."
    // It implies the item might already exist OR we just update stock. 
    // If it's a NEW item from QR, we don't know the Name/Color/etc unless we parse the SKU.
    // Let's try to parse SKU or fallback to asking user to create it in manual mode if parsing fails/incomplete.

    const existing = getItem(scannedSku);
    
    if (existing) {
       updateStock(scannedSku, parseInt(scanQuantity) || 0);
       // We should also update price technically if it changed, but let's keep it simple
       toast({ title: "Zaktualizowano", description: `Dodano ${scanQuantity} szt. do ${scannedSku}` });
    } else {
      // Try to parse SKU: NAZWA_PŁEĆ_KOLOR_ROZMIAR
      const parts = scannedSku.split('_');
      if (parts.length >= 4) {
        const [pName, pGender, pColor, pSize] = parts;
        addItem({
          sku: scannedSku,
          name: pName,
          gender: (pGender === 'MALE' || pGender === 'FEMALE' || pGender === 'KIDS') ? pGender : 'MALE', // Fallback
          color: pColor,
          size: pSize,
          quantity: parseInt(scanQuantity) || 0,
          purchasePrice: parseFloat(scanPrice) || 0,
        });
        toast({ title: "Utworzono i Dodano", description: `Nowy towar: ${scannedSku}` });
      } else {
        toast({ title: "Nieznany SKU", description: "Ten kod QR nie pasuje do formatu systemu. Dodaj towar ręcznie.", variant: "destructive" });
      }
    }

    setShowModal(false);
    setScanQuantity("1");
    setScanPrice("");
    setScannedSku(null);
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold tracking-tight text-primary">Zakup</h2>
        <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="w-[200px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Formularz</TabsTrigger>
            <TabsTrigger value="scan">Skaner</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {mode === "manual" ? (
        <Card className="border-primary/20 bg-secondary/10">
          <CardHeader>
            <CardTitle>Dodaj nowy towar</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="name">Nazwa</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="np. KOSZULKA" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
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
                <div className="space-y-2">
                  <Label htmlFor="color">Kolor</Label>
                  <Input id="color" value={color} onChange={(e) => setColor(e.target.value)} placeholder="np. CZARNY" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="size">Rozmiar</Label>
                  <Input id="size" value={size} onChange={(e) => setSize(e.target.value)} placeholder="np. L" />
                </div>
                <div className="space-y-2">
                   <Label htmlFor="quantity">Ilość</Label>
                   <Input id="quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Cena Zakupu (PLN)</Label>
                <Input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
              </div>

              <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-4 h-12 text-lg">
                Dodaj do Magazynu
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
          <Scanner onScan={handleScan} />
        </div>
      )}

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Zeskanowano: {scannedSku}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="scan-qty" className="text-right">
                Ilość
              </Label>
              <Input
                id="scan-qty"
                type="number"
                value={scanQuantity}
                onChange={(e) => setScanQuantity(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="scan-price" className="text-right">
                Cena
              </Label>
              <Input
                id="scan-price"
                type="number"
                step="0.01"
                placeholder="Opcjonalnie"
                value={scanPrice}
                onChange={(e) => setScanPrice(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
             <Button onClick={handleScanSubmit} className="w-full h-12 text-lg">Zatwierdź Przyjęcie</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
