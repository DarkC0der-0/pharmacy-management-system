# Animated Form Components

A collection of reusable animated form components for the Pharmacy Management System, built with React, TypeScript, and Framer Motion.

## Components

### AnimatedInput

A text input component with animated label and error handling.

```tsx
import { AnimatedInput } from "@/components/ui/animated-input";

<AnimatedInput
  label="Username"
  name="username"
  value={formState.username}
  onChange={handleChange}
  animationVariant="float"
  error={errors.username}
/>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Label text for the input |
| `error` | `string` | Optional error message |
| `animationVariant` | `"float" \| "highlight" \| "expand" \| "none"` | Animation style |
| `className` | `string` | Optional container class name |
| `labelClassName` | `string` | Optional label class name |
| `inputClassName` | `string` | Optional input class name |
| `...rest` | `InputHTMLAttributes<HTMLInputElement>` | All standard input attributes |

### AnimatedSelect

A dropdown select component with animated label and options.

```tsx
import { AnimatedSelect } from "@/components/ui/animated-select";

<AnimatedSelect
  label="Category"
  name="category"
  value={formState.category}
  onValueChange={(value) => handleSelectChange("category", value)}
  animationVariant="highlight"
  error={errors.category}
  options={[
    { value: "option1", label: "Option 1" },
    { value: "option2", label: "Option 2" }
  ]}
/>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Label text for the select |
| `name` | `string` | Field name |
| `value` | `string` | Current value |
| `onValueChange` | `(value: string) => void` | Value change handler |
| `options` | `SelectOption[] \| SelectOptionGroup[]` | Options or option groups |
| `error` | `string` | Optional error message |
| `animationVariant` | `"float" \| "highlight" \| "expand" \| "none"` | Animation style |
| `required` | `boolean` | Whether the field is required |
| `placeholder` | `string` | Optional placeholder text |
| `className` | `string` | Optional container class name |
| `labelClassName` | `string` | Optional label class name |
| `disabled` | `boolean` | Whether the select is disabled |

### AnimatedTextarea

A multi-line text input with animated label and focus states.

```tsx
import { AnimatedTextarea } from "@/components/ui/animated-textarea";

<AnimatedTextarea
  label="Description"
  name="description"
  value={formState.description}
  onChange={handleChange}
  animationVariant="highlight"
  rows={3}
  error={errors.description}
/>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Label text for the textarea |
| `error` | `string` | Optional error message |
| `animationVariant` | `"float" \| "highlight" \| "expand" \| "none"` | Animation style |
| `className` | `string` | Optional container class name |
| `labelClassName` | `string` | Optional label class name |
| `textareaClassName` | `string` | Optional textarea class name |
| `...rest` | `TextareaHTMLAttributes<HTMLTextAreaElement>` | All standard textarea attributes |

### AnimatedSwitch

A toggle switch component with animated feedback.

```tsx
import { AnimatedSwitch } from "@/components/ui/animated-switch";

<AnimatedSwitch
  id="requiresPrescription"
  label="Requires Prescription"
  description="Toggle if this product requires a prescription"
  checked={formState.requiresPrescription}
  onCheckedChange={(checked) => handleSwitchChange("requiresPrescription", checked)}
  animationVariant="bounce"
/>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Label text for the switch |
| `description` | `string` | Optional description text |
| `animationVariant` | `"bounce" \| "pulse" \| "slide" \| "none"` | Animation style |
| `className` | `string` | Optional container class name |
| `labelClassName` | `string` | Optional label class name |
| `checked` | `boolean` | Whether the switch is checked |
| `onCheckedChange` | `(checked: boolean) => void` | Change handler |
| `disabled` | `boolean` | Whether the switch is disabled |
| `id` | `string` | ID for the switch element |

### AnimatedButton

A button component with hover and click animations.

```tsx
import AnimatedButton from "@/components/ui/animated-button";

<AnimatedButton
  onClick={handleSubmit}
  disabled={isSubmitting}
  animationVariant="pulse"
>
  {isSubmitting ? "Saving..." : "Save"}
</AnimatedButton>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `children` | `React.ReactNode` | Button content |
| `animationVariant` | `"tap" \| "scale" \| "pulse" \| "glow"` | Animation style |
| `variant` | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link"` | Button style variant |
| `size` | `"default" \| "sm" \| "lg" \| "icon"` | Button size |
| `...rest` | `ButtonHTMLAttributes<HTMLButtonElement>` | All standard button attributes |

## Usage in Forms

These components are designed to work together in forms. Here's an example of using them in a form:

```tsx
import { useState } from "react";
import { AnimatedInput } from "@/components/ui/animated-input";
import { AnimatedSelect } from "@/components/ui/animated-select";
import { AnimatedTextarea } from "@/components/ui/animated-textarea";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import AnimatedButton from "@/components/ui/animated-button";

export function MyForm() {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    isActive: false,
  });
  
  const [errors, setErrors] = useState({});
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleSwitchChange = (name, checked) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    // Form submission logic
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <AnimatedInput
        label="Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        animationVariant="float"
        error={errors.name}
      />
      
      <AnimatedSelect
        label="Category"
        name="category"
        value={formData.category}
        onValueChange={(value) => handleSelectChange("category", value)}
        animationVariant="highlight"
        error={errors.category}
        options={[
          { value: "option1", label: "Option 1" },
          { value: "option2", label: "Option 2" }
        ]}
      />
      
      <AnimatedTextarea
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        animationVariant="highlight"
        rows={3}
        error={errors.description}
      />
      
      <AnimatedSwitch
        id="isActive"
        label="Active"
        description="Toggle to activate"
        checked={formData.isActive}
        onCheckedChange={(checked) => handleSwitchChange("isActive", checked)}
        animationVariant="bounce"
      />
      
      <AnimatedButton
        type="submit"
        animationVariant="pulse"
      >
        Submit
      </AnimatedButton>
    </form>
  );
}
```

## Animation Variants

Each component supports different animation variants:

- **float**: Label floats up when focused
- **highlight**: Subtle highlight effect on focus
- **expand**: Element expands slightly when focused
- **bounce**: Playful bounce effect on interaction
- **pulse**: Pulsing effect for emphasis
- **tap**: Simple scale down on tap/click
- **scale**: Scale up on hover, down on tap
- **glow**: Adds a subtle glow effect on hover

## Demo Pages

- **Form Showcase**: `/ui/form-showcase` - Interactive demo of all components
- **Form Components Documentation**: `/ui/form-components` - Detailed documentation with examples
