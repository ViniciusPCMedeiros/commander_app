"use client";

import { useState, useTransition } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CardListTextarea } from "@/components/card-list-textarea";
import { importCollection } from "@/lib/actions/collection";

/** userId/ownerName: importar para a coleção de outro jogador (só o root). */
export function ImportDialog({ userId, ownerName }: { userId?: string; ownerName?: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload /> Importar em lote
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{userId ? `Importar cartas para ${ownerName}` : "Importar cartas"}</DialogTitle>
          <DialogDescription>
            Uma carta por linha (&quot;2 Sol Ring&quot;). As quantidades são somadas ao que{" "}
            {userId ? `${ownerName} já tem` : "você já tem"}. Dados e imagens
            vêm da Scryfall (busca em lote, até 75 por requisição).
          </DialogDescription>
        </DialogHeader>
        <CardListTextarea
          rows={12}
          max={40_000}
          aria-label="Lista de cartas"
          value={text}
          onChange={setText}
          placeholder={"1 Sol Ring\n2 Cultivate\n1 Esika, God of the Tree\n1 Rhystic Study"}
        />
        <DialogFooter>
          <Button
            disabled={pending || !text.trim()}
            onClick={() =>
              startTransition(async () => {
                const res = await importCollection(text, userId);
                if (res.error) {
                  toast.error(res.error);
                  return;
                }
                toast.success(`${res.imported} carta(s) importada(s)`);
                if (res.skippedProxies) toast.info(`${res.skippedProxies} proxy(s) ignorado(s): proxies não entram na coleção física.`);
                if (res.notFound?.length) toast.warning(`Não encontradas: ${res.notFound.join(", ")}`, { duration: 10000 });
                setText("");
                setOpen(false);
              })
            }
          >
            {pending && <Loader2 className="animate-spin" />} Importar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
