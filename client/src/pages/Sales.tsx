import { useState } from "react";
import { useStore } from "@/lib/store";
import { Scanner } from "@/components/Scanner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";

export default function Sales() {
  const { updateStock, getItem } = useStore();
  const { toast } = useToast();
  const [scannedSku, setScannedSku] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [currentItem, setCurrentItem] = useState<any>(null);

  const handleScan = (decodedText: string) => {
    setScannedSku(decodedText);
    const item = getItem(decodedText);
    setCurrentItem(item);
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!scannedSku) return;
    
    const qtyToSell = parseInt(quantity) || 0;
    updateStock(scannedSku, -qtyToSell);
    
    toast({ 
      title: "Sprzedano", 
      description: `Wydano ${qtyToSell} szt. towaru ${scannedSku}` 
    });

    setShowModal(false);
    setQuantity("1");
    setScannedSku(null);
  };

  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-2xl font-bold tracking-tight text-destructive">Sprzedaż / Wydanie</h2>
      
      <Card className="p-4 border-destructive/20 bg-destructive/5">
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
          <Scanner onScan={handleScan} />
          <p className="mt-4 text-center text-muted-foreground">
            Zeskanuj towar aby go wydać z magazynu
          </p>
        </div>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Wydanie Towaru</DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            <div className="bg-secondary/50 p-3 rounded-md">
                <p className="font-mono text-sm break-all">{scannedSku}</p>
                {currentItem ? (
                    <div className="text-sm mt-1 text-muted-foreground">
                        Stan obecny: <span className={currentItem.quantity < 0 ? "text-destructive" : "text-green-500"}>{currentItem.quantity}</span>
                    </div>
                ) : (
                    <div className="text-sm mt-1 text-orange-500">
                        Towar nie istnieje w bazie (zostanie utworzony ujemny stan)
                    </div>
                )}
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="qty" className="text-right">
                Ilość
              </Label>
              <Input
                id="qty"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="col-span-3 text-lg font-bold"
                autoFocus
              />
            </div>
          </div>
          
          <DialogFooter>
             <Button variant="destructive" onClick={handleSubmit} className="w-full h-12 text-lg">Zatwierdź Sprzedaż</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
