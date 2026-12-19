import { useState } from "react";
import { Edit, Home, MapPin, Phone, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { addressProblem, cleanPhone, toAddressForm } from "@/lib/customer";
import { useDeleteAddressMutation, useSaveAddressMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import AddressFields from "./AddressFields";

function AddressDialog({ userId, address, onClose }) {
  const [form, setForm] = useState(() => toAddressForm(address));
  const [saveAddress, { isLoading }] = useSaveAddressMutation();

  const submit = async (event) => {
    event.preventDefault();
    const problem = addressProblem(form);
    if (problem) return toast({ title: problem, variant: "destructive" });
    try {
      await saveAddress({ userId, addressId: address?._id, ...form, phone: cleanPhone(form.phone) }).unwrap();
      toast({ title: address ? "Address updated" : "Address added" });
      onClose();
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="overflow-y-auto sm:max-w-[500px]">
        <DialogHeader><DialogTitle className="text-xl font-bold text-ink">{address ? "Edit Address" : "Add Your Address"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <AddressFields form={form} onChange={setForm} notesLabel="Delivery Notes (Optional)" />
          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="shine" disabled={isLoading} className="h-11 flex-1 font-semibold">{isLoading ? "Saving..." : address ? "Save Changes" : "Add Address"}</Button>
            <Button type="button" variant="outline" onClick={onClose} className="h-11 flex-1 font-semibold">Cancel</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AddressBook({ userId, address }) {
  const [isEditing, setIsEditing] = useState(false);
  const [deleteAddress, { isLoading: isDeleting }] = useDeleteAddressMutation();

  const remove = async () => {
    try {
      await deleteAddress({ userId, addressId: address._id }).unwrap();
      toast({ title: "Address deleted" });
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <>
      {address ? (
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm">
          <h4 className="font-bold text-gray-900">{address.name}</h4>
          <p className="mb-4 text-xs text-gray-500">Your Delivery Address</p>
          <div className="mb-4 space-y-3 text-sm text-gray-700">
            <p className="flex items-start gap-2"><Home className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" /> {address.address}</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-gray-400" /> {address.city} - {address.pincode}</p>
            <p className="flex items-center gap-2 font-semibold text-gray-900"><Phone className="h-4 w-4 shrink-0 text-gray-400" /> {address.phone}</p>
            {address.notes && <p className="border-t border-gray-100 pt-2 text-xs text-gray-500">Note: {address.notes}</p>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(true)} className="flex-1 gap-2"><Edit className="h-4 w-4" /> Edit</Button>
            <Button variant="outline" onClick={remove} disabled={isDeleting} className="flex-1 gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <MapPin className="mb-6 h-20 w-20 text-slate-300" strokeWidth={1.5} />
          <h3 className="mb-2 text-2xl font-bold text-slate-800">No Address Saved</h3>
          <p className="mb-6 text-sm text-slate-500">Save your delivery address to check out faster.</p>
          <Button variant="shine" onClick={() => setIsEditing(true)} className="h-11 gap-2 rounded-full px-7 font-semibold"><MapPin className="h-5 w-5" /> Add Your Address</Button>
        </div>
      )}
      {isEditing && <AddressDialog userId={userId} address={address} onClose={() => setIsEditing(false)} />}
    </>
  );
}
