import { useState, useMemo } from "react";
import { useStore, Item } from "@/lib/store";
import { Scanner } from "@/components/Scanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Trash2, Edit2, RefreshCw, ArrowUpDown, Printer, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type SortConfig = {
  key: keyof Item | null;
  direction: "asc" | "desc";
};

export default function Inventory() {
  const { items, updateStock, deleteItem } = useStore();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: "asc" });
  
  const handleSort = (key: keyof Item) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedAndFilteredItems = useMemo(() => {
    let result = items.filter(item => 
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];
        
        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [items, searchTerm, sortConfig]);

  const stats = useMemo(() => {
    return items.reduce((acc, item) => {
      acc.totalQty += item.quantity;
      acc.totalValue += item.quantity * item.purchasePrice;
      return acc;
    }, { totalQty: 0, totalValue: 0 });
  }, [items]);

  const handlePrintRemanent = () => {
    window.print();
  };

  const handleScan = (decodedText: string) => {
    setSearchTerm(decodedText);
    setIsScanning(false);
    toast({ title: "Znaleziono", description: `Filtrowanie po: ${decodedText}` });
  };

  const handleDelete = (sku: string) => {
    if (confirm("Czy na pewno chcesz usunąć ten towar?")) {
      deleteItem(sku);
      toast({ title: "Usunięto", description: `Towar ${sku} został usunięty.` });
    }
  };

  return (
    <div className="space-y-4 h-full flex flex-col pb-20">
      <div className="flex items-center justify-between no-print">
        <h2 className="text-2xl font-bold tracking-tight">Magazyn</h2>
        <div className="flex gap-2">
          <Button size="icon" variant="outline" onClick={handlePrintRemanent} title="Drukuj Raport">
              <Printer className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="outline" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Print-only Stats Header */}
      <div className="hidden print:block mb-8 space-y-2">
        <h1 className="text-3xl font-bold border-b-2 pb-2">Raport Remanentu - {new Date().toLocaleDateString()}</h1>
        <div className="grid grid-cols-2 gap-4 mt-4 bg-secondary/20 p-4 rounded-lg">
          <div>
            <p className="text-sm uppercase text-muted-foreground font-bold">Całkowita ilość sztuk</p>
            <p className="text-2xl font-mono">{stats.totalQty}</p>
          </div>
          <div>
            <p className="text-sm uppercase text-muted-foreground font-bold">Wartość magazynu (Netto)</p>
            <p className="text-2xl font-mono">{stats.totalValue.toFixed(2)} PLN</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 no-print">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-4">
            <p className="text-[10px] uppercase text-muted-foreground font-bold">Suma Sztuk</p>
            <p className="text-xl font-mono font-bold">{stats.totalQty}</p>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-4">
            <p className="text-[10px] uppercase text-muted-foreground font-bold">Wartość (PLN)</p>
            <p className="text-xl font-mono font-bold">{stats.totalValue.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2 no-print">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Szukaj SKU..." 
            className="pl-8" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant={isScanning ? "destructive" : "secondary"} onClick={() => setIsScanning(!isScanning)}>
          {isScanning ? "Zamknij" : "Skanuj"}
        </Button>
      </div>

      {isScanning && (
        <Card className="mb-4 no-print">
            <CardContent className="pt-6">
                <Scanner onScan={handleScan} />
            </CardContent>
        </Card>
      )}

      <div className="border rounded-md overflow-hidden flex-1 bg-card">
        <div className="overflow-auto max-h-[60vh] md:max-h-none">
          <Table>
            <TableHeader className="bg-secondary/50 sticky top-0 z-10">
              <TableRow>
                <TableHead onClick={() => handleSort('sku')} className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-1">SKU <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead onClick={() => handleSort('name')} className="cursor-pointer hover:bg-accent/50 transition-colors hidden md:table-cell">
                  <div className="flex items-center gap-1">NAZWA <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead onClick={() => handleSort('color')} className="cursor-pointer hover:bg-accent/50 transition-colors hidden sm:table-cell">
                  <div className="flex items-center gap-1">KOLOR <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead onClick={() => handleSort('gender')} className="cursor-pointer hover:bg-accent/50 transition-colors hidden lg:table-cell">
                  <div className="flex items-center gap-1">PŁEĆ <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead onClick={() => handleSort('size')} className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-1">ROZM <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead onClick={() => handleSort('quantity')} className="cursor-pointer hover:bg-accent/50 transition-colors text-right">
                  <div className="flex items-center justify-end gap-1">ILOŚĆ <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead onClick={() => handleSort('purchasePrice')} className="cursor-pointer hover:bg-accent/50 transition-colors text-right hidden sm:table-cell">
                  <div className="flex items-center justify-end gap-1">CENA <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead className="w-[50px] no-print"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAndFilteredItems.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                        Brak towarów
                    </TableCell>
                </TableRow>
              ) : (
                sortedAndFilteredItems.map((item) => (
                    <TableRow key={item.sku} className="print:text-xs">
                    <TableCell className="font-mono font-bold">
                      {item.sku}
                      <div className="md:hidden text-[10px] text-muted-foreground font-normal">{item.name}</div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{item.name}</TableCell>
                    <TableCell className="hidden sm:table-cell">{item.color}</TableCell>
                    <TableCell className="hidden lg:table-cell">{item.gender}</TableCell>
                    <TableCell>{item.size}</TableCell>
                    <TableCell className="text-right">
                        <span className={`font-bold font-mono ${item.quantity < 0 ? 'text-destructive' : 'text-green-500'}`}>
                            {item.quantity}
                        </span>
                    </TableCell>
                    <TableCell className="text-right font-mono hidden sm:table-cell">{item.purchasePrice.toFixed(2)}</TableCell>
                    <TableCell className="no-print">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(item.sku)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </TableCell>
                    </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <style>{`
        @media print {
            .no-print { display: none ! ghost; }
            body { background: white; color: black; }
            .bg-card { border: none; }
            .TableBody tr { border-bottom: 1px solid #eee; }
            @page { margin: 1cm; }
        }
      `}</style>
    </div>
  );
}

