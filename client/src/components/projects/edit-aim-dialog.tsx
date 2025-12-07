import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Aim } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const aimFormSchema = z.object({
  name: z.string().min(1, "Aim name is required"),
  description: z.string().default(""),
  dueDate: z.string().optional(),
});

type AimFormValues = z.infer<typeof aimFormSchema>;

interface EditAimDialogProps {
  aim: Aim;
  onSubmit: (payload: { id: string; data: Partial<Aim> }) => void;
}

export function EditAimDialog({ aim, onSubmit }: EditAimDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<AimFormValues>({
    resolver: zodResolver(aimFormSchema),
    defaultValues: {
      name: aim.name,
      description: aim.description,
      dueDate: aim.dueDate ? format(new Date(aim.dueDate), "yyyy-MM-dd") : "",
    },
  });

  const handleSubmit = (values: AimFormValues) => {
    const aimData = {
      ...values,
      dueDate: values.dueDate && values.dueDate.trim() !== "" ? values.dueDate : undefined,
    };
    onSubmit({ id: aim.id, data: aimData });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" data-testid={`button-edit-aim-${aim.id}`}>
          <Pencil className="w-3 h-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Aim</DialogTitle>
          <DialogDescription>
            Update your task details
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Aim Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Research competitors"
                      {...field}
                      data-testid="input-edit-aim-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add details..."
                      className="resize-none"
                      {...field}
                      data-testid="input-edit-aim-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date (optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      data-testid="input-edit-aim-due-date"
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    This will appear on your calendar
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                data-testid="button-cancel-edit-aim"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-edit-aim">
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
