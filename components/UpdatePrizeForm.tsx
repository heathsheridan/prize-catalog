"use client";

import { useState, useEffect } from "react";
import { Prize, PrizeCategory, PrizeStatus, Category } from "@/types/prize";
import { X, AlertCircle } from "lucide-react";

interface UpdatePrizeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (prize: Prize) => void;
  existingPrizes: Prize[];
  categories: Category[];
  prizeToUpdate: Prize | null;
}

interface FormErrors {
  [key: string]: string;
}

interface FormData {
  name: string;
  category: PrizeCategory | "";
  status: PrizeStatus;
  display_value: string;
  description_short: string;
  draw_level: string;
  unique: boolean;
  divisible: boolean;
  etp_eligible: boolean;
  verification_required: boolean;
  can_be_used_as_gift: boolean;
  drives_high_ce_contact: boolean;
  typical_contact_volume: string;
  variants: string[];
  has_children: boolean;
  children: Array<{ name: string; value: string; draw_level: string }>;
}

const DRAW_LEVELS = [
  "ticket",
  "postcode_full",
  "postcode_sector",
  "postcode_district",
  "postcode_area",
];

export function UpdatePrizeForm({
  isOpen,
  onClose,
  onSave,
  existingPrizes,
  categories,
  prizeToUpdate,
}: UpdatePrizeFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    category: "",
    status: "active",
    display_value: "",
    description_short: "",
    draw_level: "",
    unique: false,
    divisible: false,
    etp_eligible: false,
    verification_required: false,
    can_be_used_as_gift: false,
    drives_high_ce_contact: false,
    typical_contact_volume: "",
    variants: [],
    has_children: false,
    children: [{ name: "", value: "", draw_level: "" }],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<{
    show: boolean;
    existingPrize: Prize | null;
    duplicateValue: number | null;
  }>({ show: false, existingPrize: null, duplicateValue: null });
  const [variantInput, setVariantInput] = useState("");

  const selectedCategory = categories.find((cat) => cat.id === formData.category);

  // Load prize data when form opens
  useEffect(() => {
    if (isOpen && prizeToUpdate) {
      // Extract numeric value from display_value
      const numericValue = parseFloat(prizeToUpdate.display.display_value.replace(/[£,\s]/g, ""));
      
      setFormData({
        name: prizeToUpdate.name,
        category: prizeToUpdate.category,
        status: prizeToUpdate.status,
        display_value: isNaN(numericValue) ? "" : numericValue.toString(),
        description_short: prizeToUpdate.display.description_short,
        draw_level: prizeToUpdate.configuration.draw_level,
        unique: prizeToUpdate.configuration.unique,
        divisible: prizeToUpdate.configuration.divisible,
        etp_eligible: prizeToUpdate.configuration.etp_eligible,
        verification_required: prizeToUpdate.verification_required,
        can_be_used_as_gift: prizeToUpdate.operational_flags.can_be_used_as_gift,
        drives_high_ce_contact: prizeToUpdate.operational_flags.drives_high_ce_contact,
        typical_contact_volume: prizeToUpdate.operational_flags.typical_contact_volume || "",
        variants: prizeToUpdate.variants || [],
        has_children: !!prizeToUpdate.children && prizeToUpdate.children.length > 0,
        children:
          prizeToUpdate.children && prizeToUpdate.children.length > 0
            ? prizeToUpdate.children.map((child) => ({
                name: child.name,
                value: child.value.toString(),
                draw_level: child.draw_level,
              }))
            : [{ name: "", value: "", draw_level: "" }],
      });
      setErrors({});
      setShowCloseConfirm(false);
      setDuplicateWarning({ show: false, existingPrize: null, duplicateValue: null });
      setVariantInput("");
    }
  }, [isOpen, prizeToUpdate]);

  const incrementVersion = (currentVersion: string): string => {
    const [major, minor] = currentVersion.split(".").map(Number);
    return `${major}.${minor + 1}`;
  };

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case "name":
        if (!value || value.trim().length === 0) return "Name is required";
        if (value.trim().length < 3) return "Name must be at least 3 characters";
        // Allow same name if it's the prize being updated
        if (
          prizeToUpdate &&
          existingPrizes.some(
            (p) => p.name.toLowerCase() === value.toLowerCase().trim() && p.id !== prizeToUpdate.id
          )
        ) {
          return "A prize with this name already exists";
        }
        return "";
      case "category":
        if (!value) return "Category is required";
        return "";
      case "display_value":
        if (!value || value.trim().length === 0) return "Prize value is required";
        const numValue = parseFloat(value.replace(/[£,\s]/g, ""));
        if (isNaN(numValue)) return "Prize value must be a number";
        if (numValue < 0) return "Prize value cannot be negative";
        const decimalPart = value.includes(".") ? value.split(".")[1] : "";
        if (decimalPart && decimalPart.length > 2) return "Prize value can have up to 2 decimal places";
        return "";
      case "description_short":
        if (!value || value.trim().length === 0) return "Description is required";
        if (value.trim().length < 10) return "Description must be at least 10 characters";
        return "";
      case "draw_level":
        if (!value) return "Draw level is required";
        return "";
      default:
        return "";
    }
  };

  const checkDuplicateValue = (): { found: boolean; prize: Prize | null; value: number | null } => {
    if (!formData.display_value) return { found: false, prize: null, value: null };
    
    const numericValue = parseFloat(formData.display_value.replace(/[£,\s]/g, ""));
    if (isNaN(numericValue)) return { found: false, prize: null, value: null };
    
    // Check if any existing prize (except the one being updated) has the same numeric value
    const matchingPrize = existingPrizes.find((prize) => {
      if (prizeToUpdate && prize.id === prizeToUpdate.id) return false;
      const prizeNumericValue = parseFloat(prize.display.display_value.replace(/[£,\s]/g, ""));
      if (isNaN(prizeNumericValue)) return false;
      return Math.abs(prizeNumericValue - numericValue) < 0.01;
    });
    
    return {
      found: matchingPrize !== undefined,
      prize: matchingPrize || null,
      value: numericValue,
    };
  };

  const handleChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    if (name === "display_value") {
      const duplicate = checkDuplicateValue();
      if (duplicate.found) {
        setDuplicateWarning({
          show: true,
          existingPrize: duplicate.prize,
          duplicateValue: duplicate.value,
        });
      } else {
        setDuplicateWarning({ show: false, existingPrize: null, duplicateValue: null });
      }
    }
  };

  const handleBlur = (name: string, value: any) => {
    const error = validateField(name, value);
    if (error) {
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const addVariant = () => {
    if (variantInput.trim() && !formData.variants.includes(variantInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        variants: [...prev.variants, variantInput.trim()],
      }));
      setVariantInput("");
    }
  };

  const removeVariant = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const addChild = () => {
    setFormData((prev) => ({
      ...prev,
      children: [...prev.children, { name: "", value: "", draw_level: "" }],
    }));
  };

  const updateChild = (index: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      children: prev.children.map((child, i) =>
        i === index ? { ...child, [field]: value } : child
      ),
    }));
  };

  const removeChild = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      children: prev.children.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!prizeToUpdate) return;
    
    const newErrors: FormErrors = {};
    Object.keys(formData).forEach((key) => {
      if (key !== "variants" && key !== "children" && key !== "has_children" && key !== "typical_contact_volume") {
        const error = validateField(key, formData[key as keyof FormData]);
        if (error) newErrors[key] = error;
      }
    });
    
    if (formData.display_value) {
      const decimalPart = formData.display_value.includes(".") ? formData.display_value.split(".")[1] : "";
      if (decimalPart && decimalPart.length > 2) {
        newErrors.display_value = "Prize value can have up to 2 decimal places";
      }
    }
    
    if (formData.has_children) {
      formData.children.forEach((child, index) => {
        if (!child.name.trim()) newErrors[`child_${index}_name`] = "Child name is required";
        if (!child.value || isNaN(parseFloat(child.value))) {
          newErrors[`child_${index}_value`] = "Valid child value is required";
        }
        if (!child.draw_level) newErrors[`child_${index}_draw_level`] = "Child draw level is required";
      });
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    const duplicate = checkDuplicateValue();
    if (duplicate.found && !duplicateWarning.show) {
      setDuplicateWarning({
        show: true,
        existingPrize: duplicate.prize,
        duplicateValue: duplicate.value,
      });
      return;
    }
    
    // Format display_value as currency
    const numericValue = parseFloat(formData.display_value.replace(/[£,\s]/g, ""));
    const formattedValue = new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: numericValue % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(numericValue);
    
    // Increment version
    const newVersion = incrementVersion(prizeToUpdate.version);
    
    // Create updated prize object
    const updatedPrize: Prize = {
      ...prizeToUpdate,
      name: formData.name.trim(),
      category: formData.category as PrizeCategory,
      status: formData.status,
      version: newVersion,
      display: {
        icon: selectedCategory?.icon || prizeToUpdate.display.icon,
        display_value: formattedValue,
        description_short: formData.description_short.trim(),
      },
      configuration: {
        draw_level: formData.draw_level,
        unique: formData.unique,
        divisible: formData.divisible,
        etp_eligible: formData.etp_eligible,
      },
      verification_required: formData.verification_required,
      operational_flags: {
        can_be_used_as_gift: formData.can_be_used_as_gift,
        drives_high_ce_contact: formData.drives_high_ce_contact,
        typical_contact_volume: formData.typical_contact_volume.trim() || undefined,
      },
      variants: formData.variants.length > 0 ? formData.variants : undefined,
      children:
        formData.has_children && formData.children.length > 0
          ? formData.children.map((child) => ({
              name: child.name.trim(),
              value: parseFloat(child.value),
              draw_level: child.draw_level,
            }))
          : undefined,
    };
    
    onSave(updatedPrize);
    onClose();
  };

  const handleClose = () => {
    const hasChanges = Object.values(formData).some((value) => {
      if (typeof value === "string") return value !== "";
      if (typeof value === "boolean") return value !== false;
      if (Array.isArray(value)) return value.length > 0;
      return false;
    });
    
    if (hasChanges) {
      setShowCloseConfirm(true);
    } else {
      onClose();
    }
  };

  if (!isOpen || !prizeToUpdate) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Update Prize</h2>
            <p className="text-sm text-gray-600 mt-1">
              {prizeToUpdate.name} (v{prizeToUpdate.version} → v{incrementVersion(prizeToUpdate.version)})
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Same form fields as CreatePrizeForm - I'll reuse the structure */}
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                onBlur={(e) => handleBlur("name", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  onBlur={(e) => handleBlur("category", e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                    errors.category ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.category}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>

          {/* Display Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Display Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prize Value (GBP) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">£</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.display_value}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
                      handleChange("display_value", value);
                    }
                  }}
                  onBlur={(e) => handleBlur("display_value", e.target.value)}
                  placeholder="30000.00"
                  className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                    errors.display_value ? "border-red-500" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.display_value && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.display_value}
                </p>
              )}
              {duplicateWarning.show && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800 font-medium mb-2">
                    ⚠️ A prize with the same value already exists:
                  </p>
                  <p className="text-sm text-yellow-700 mb-3">
                    "{duplicateWarning.existingPrize?.name}" ({duplicateWarning.existingPrize?.display.display_value})
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDuplicateWarning({ show: false, existingPrize: null, duplicateValue: null })}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm"
                    >
                      Yes, update anyway
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, display_value: "" }));
                        setDuplicateWarning({ show: false, existingPrize: null, duplicateValue: null });
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                    >
                      No, change value
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description_short}
                onChange={(e) => handleChange("description_short", e.target.value)}
                onBlur={(e) => handleBlur("description_short", e.target.value)}
                rows={3}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                  errors.description_short ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.description_short && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.description_short}
                </p>
              )}
            </div>
          </div>

          {/* Configuration */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Configuration</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Draw Level <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.draw_level}
                onChange={(e) => handleChange("draw_level", e.target.value)}
                onBlur={(e) => handleBlur("draw_level", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                  errors.draw_level ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">Select draw level</option>
                {DRAW_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
              {errors.draw_level && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.draw_level}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.unique}
                  onChange={(e) => handleChange("unique", e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Unique</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.divisible}
                  onChange={(e) => handleChange("divisible", e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Divisible</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.etp_eligible}
                  onChange={(e) => handleChange("etp_eligible", e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">ETP Eligible</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.verification_required}
                  onChange={(e) => handleChange("verification_required", e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Verification Required</span>
              </label>
            </div>
          </div>

          {/* Operational Flags */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Operational Flags</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.can_be_used_as_gift}
                  onChange={(e) => handleChange("can_be_used_as_gift", e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Can be Used as Gift</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.drives_high_ce_contact}
                  onChange={(e) => handleChange("drives_high_ce_contact", e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Drives High CE Contact</span>
              </label>
            </div>

            {formData.drives_high_ce_contact && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Typical Contact Volume (optional)
                </label>
                <input
                  type="text"
                  value={formData.typical_contact_volume}
                  onChange={(e) => handleChange("typical_contact_volume", e.target.value)}
                  placeholder="e.g., 300+ calls - delivery issues"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Variants */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Variants (Optional)</h3>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={variantInput}
                onChange={(e) => setVariantInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addVariant())}
                placeholder="Enter variant name (e.g., Saturday)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addVariant}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Add
              </button>
            </div>

            {formData.variants.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.variants.map((variant, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {variant}
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Children */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.has_children}
                onChange={(e) => handleChange("has_children", e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-lg font-semibold text-gray-900">Has Child Prizes (Hierarchical)</span>
            </label>

            {formData.has_children && (
              <div className="space-y-3 pl-6 border-l-2 border-gray-200">
                {formData.children.map((child, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">Child Prize {index + 1}</h4>
                      {formData.children.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeChild(index)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                        <input
                          type="text"
                          value={child.name}
                          onChange={(e) => updateChild(index, "name", e.target.value)}
                          className={`w-full px-2 py-1 text-sm border rounded ${
                            errors[`child_${index}_name`] ? "border-red-500" : "border-gray-300"
                          }`}
                        />
                        {errors[`child_${index}_name`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`child_${index}_name`]}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Value</label>
                        <input
                          type="number"
                          value={child.value}
                          onChange={(e) => updateChild(index, "value", e.target.value)}
                          placeholder="1500000"
                          className={`w-full px-2 py-1 text-sm border rounded ${
                            errors[`child_${index}_value`] ? "border-red-500" : "border-gray-300"
                          }`}
                        />
                        {errors[`child_${index}_value`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`child_${index}_value`]}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Draw Level</label>
                        <select
                          value={child.draw_level}
                          onChange={(e) => updateChild(index, "draw_level", e.target.value)}
                          className={`w-full px-2 py-1 text-sm border rounded ${
                            errors[`child_${index}_draw_level`] ? "border-red-500" : "border-gray-300"
                          }`}
                        >
                          <option value="">Select</option>
                          {DRAW_LEVELS.map((level) => (
                            <option key={level} value={level}>
                              {level.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                        {errors[`child_${index}_draw_level`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`child_${index}_draw_level`]}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addChild}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                >
                  + Add Child Prize
                </button>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Update Prize
            </button>
          </div>
        </form>
      </div>

      {/* Close Confirmation Dialog */}
      {showCloseConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Discard Changes?</h3>
            <p className="text-sm text-gray-600 mb-4">
              You have unsaved changes. Are you sure you want to close without saving?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowCloseConfirm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowCloseConfirm(false);
                  onClose();
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

