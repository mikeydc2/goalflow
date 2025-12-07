import { useState } from "react";
import { Plus } from "lucide-react";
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
import { insertAimSchema, type InsertAim } from "@shared/schema";
import { z } from "zod";

const aimFormSchema = z.object({
  goalId: z.string(),
  name: z.string().min(1, "Aim name is required"),
  description: z.string().default(""),
  dueDate: z.string().optional(),
  completed: z.boolean().default(false),
});

type AimFormValues = z.infer<typeof aimFormSchema>;

interface AimDialogProps {
  goalId: string;
  onSubmit: (data: InsertAim) => void;
  trigger?: React.ReactNode;
}

export function AimDialog({ goalId, onSubmit, trigger }: AimDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<AimFormValues>({
    resolver: zodResolver(aimFormSchema),
    defaultValues: {
      goalId,
      name: "",
      description: "",
      dueDate: "",
      completed: false,
    },
  });

  const handleSubmit = (values: AimFormValues) => {
    const aimData: InsertAim = {
      ...values,
      dueDate: values.dueDate && values.dueDate.trim() !== "" ? values.dueDate : undefined,
    } as unknown as InsertAim;
    onSubmit(aimData);
    setOpen(false);
    form.reset({
      goalId,
      name: "",
      description: "",
      dueDate: "",
      completed: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" data-testid="button-add-aim">
            <Plus className="w-4 h-4 mr-2" />
            Add Aim
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Aim</DialogTitle>
          <DialogDescription>
            Add a task to complete this goal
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
                      data-testid="input-aim-name"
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
                      data-testid="input-aim-description"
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
                      data-testid="input-aim-due-date"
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
                data-testid="button-cancel-aim"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-aim">
                Create Aim
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
