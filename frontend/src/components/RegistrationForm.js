import React, { useState } from "react";
import BasicInfoStep from "./registrationSteps/BasicInfoStep"; // Step 1
import OperationStep from "./registrationSteps/OperationStep"; // Step 2
import ContactStep from "./registrationSteps/ContactStep"; // Step 3
import FileUploadStep from "./registrationSteps/FileUploadStep"; // Step 4

const RegistrationForm = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // 🔹 Initial Form Data (including files)
  const [formData, setFormData] = useState({
    name: "",
    shortname: "",
    description: "",
    address: "",
    representation: "",
    operationDetails: {
      organization_registration: "",
      other_organization_registration: "",
      date_established: "",
      psic: "",
      target_members: "",
      number_of_members: { male: 0, female: 0 },
      annual_production: [{
        product: "", type: "", quantity: 0, unit: "", market_value: 0
      }],
      production_scope: "",
      sales_scope: "",
      total_assets: 0,
      total_liabilities: 0,
      annual_gross_income: 0,
      procurement_experience: [],
      sponsor_agency: "",
      other_sponsor_agency: "",
    },
    primaryContact: {
      name: "",
      designation: "",
      email: "",
      telephone: "",
      mobile: "",
    },
    secondaryContact: {
      name: "",
      designation: "",
      email: "",
      telephone: "",
      mobile: "",
    },
    files: {}, // 🔹 Now properly handled in FormData
  });

  // 🔹 Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    setLoading(true);

    try {
        const formDataToSend = new FormData();

        // ✅ Ensure all fields are appended properly
        Object.keys(formData).forEach((key) => {
            if (key !== "files") {
                formDataToSend.append(key, JSON.stringify(formData[key])); // ✅ Convert objects to JSON
            }
        });

        // ✅ Append all files
        Object.keys(formData.files).forEach((fileKey) => {
          const fileData = formData.files[fileKey];
          if (fileData?.file) {
              formDataToSend.append(fileKey, fileData.file);
              
              // Add this code to include the subfields
              const subfields = {...fileData};
              delete subfields.file; // Remove the actual file from subfields
              if (Object.keys(subfields).length > 0) {
                  formDataToSend.append(`${fileKey}_data`, JSON.stringify(subfields));
              }
          }
      });

        console.log("🟢 Final FormData being sent:", [...formDataToSend.entries()]); // ✅ Debugging Output

        // ✅ Send Request
        const response = await fetch("http://localhost:4000/api/cbos", {
            method: "POST",
            body: formDataToSend,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Failed to register CBO");
        }

        const data = await response.json();
        console.log("✅ Success:", data);
        alert("Registration Successful!");
        setStep(1);
        setFormData({
          name: "",
          shortname: "",
          description: "",
          address: "",
          representation: "",
          operationDetails: {
            organization_registration: "",
            other_organization_registration: "",
            date_established: "",
            psic: "",
            target_members: "",
            number_of_members: { male: 0, female: 0 },
            annual_production: [],
            production_scope: "",
            sales_scope: "",
            total_assets: 0,
            total_liabilities: 0,
            annual_gross_income: 0,
            procurement_experience: [],
            sponsor_agency: "",
            other_sponsor_agency: "",
          },
          primaryContact: {
            name: "",
            designation: "",
            email: "",
            telephone: "",
            mobile: "",
          },
          secondaryContact: {
            name: "",
            designation: "",
            email: "",
            telephone: "",
            mobile: "",
          },
          files: {}, // Reset file uploads
        });  // Reset form after submission
    } catch (error) {
        console.error("❌ Error registering CBO:", error);
        alert("Registration Failed: " + error.message);
    } finally {
        setLoading(false);
    }
};

  
  // 🔹 Navigation Between Steps
  const nextStep = () => {
    if (validateStep()) setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  // 🔹 Validation for Each Step
  const validateStep = () => {
    let newErrors = {};

    if (step === 1) {
      if (!formData.name.trim()) newErrors.name = "Name is required";
      if (!formData.shortname.trim()) newErrors.shortname = "Short name is required";
      if (!formData.address.trim()) newErrors.address = "Address is required";
      if (!formData.representation) {
        newErrors.representation = "Representation is required";
      } else if (!["Main", "Branch"].includes(formData.representation)) {
        newErrors.representation = "Invalid representation type";
      }
    }
    
    if (step === 2) {
      if (!formData.operationDetails.organization_registration) {
        newErrors.organization_registration = "Organization registration is required";
      } else if (!["Cooperative", "Stock Corporation", "Non-stock Corporation", "Unregistered", "Others"].includes(
        formData.operationDetails.organization_registration
      )) {
        newErrors.organization_registration = "Invalid organization registration type";
      }
  
      if (formData.operationDetails.organization_registration === "Others" &&
          !formData.operationDetails.other_organization_registration.trim()) {
        newErrors.other_organization_registration = "You must specify an organization type when 'Others' is selected";
      }
  
      if (!formData.operationDetails.date_established) {
        newErrors.date_established = "Date established is required";
      } else if (new Date(formData.operationDetails.date_established) > new Date()) {
        newErrors.date_established = "Date established cannot be in the future";
      }
  
      // ✅ Ensure Target Members is required
      if (!formData.operationDetails.target_members.trim()) {
        newErrors.target_members = "Target members field is required";
      }
  
      // ✅ Ensure Total Number of Members aren't 0
      if (
        formData.operationDetails.number_of_members.male === 0 &&
        formData.operationDetails.number_of_members.female === 0
        ) {
            newErrors.number_of_members = "Number of members cannot be zero";
        }
  
      // ✅ Ensure Annual Production has at least one product
      if (formData.operationDetails.annual_production.length === 0) {
        newErrors.annual_production = "At least one product is required in Annual Production";
      } else {
        formData.operationDetails.annual_production.forEach((product, index) => {
          if (!product.product.trim()) {
            newErrors[`annual_production_product_${index}`] = `Product name is required for item ${index + 1}`;
          }
          if (!product.type.trim()) {
            newErrors[`annual_production_type_${index}`] = `Product type is required for item ${index + 1}`;
          }
          if (product.quantity <= 0) {
            newErrors[`annual_production_quantity_${index}`] = `Quantity must be greater than 0 for item ${index + 1}`;
          }
          if (!product.unit.trim()) {
            newErrors[`annual_production_unit_${index}`] = `Unit is required for item ${index + 1}`;
          }
          if (product.market_value < 0) {
            newErrors[`annual_production_market_value_${index}`] = `Market value cannot be negative for item ${index + 1}`;
          }
        });
      }
  
      // ✅ Ensure Area/Scope of Production is required
      if (!formData.operationDetails.production_scope.trim()) {
        newErrors.production_scope = "Area/Scope of Production field is required";
      }
  
      // ✅ Ensure Area/Scope of Sales is required
      if (!formData.operationDetails.sales_scope.trim()) {
        newErrors.sales_scope = "Area/Scope of Sales field is required";
      }
  
  
      // ✅ Ensure Procurement Experience has at least one method (unless "No Experience" is selected)
      const noExperienceSelected = formData.operationDetails.procurement_experience.some(
        (exp) => exp.method === "No Experience"
      );
  
      if (!noExperienceSelected && formData.operationDetails.procurement_experience.length === 0) {
        newErrors.procurement_experience = "At least one procurement method is required";
      } else {
        formData.operationDetails.procurement_experience.forEach((entry, index) => {
          if (!entry.method.trim()) {
            newErrors[`procurement_experience_method_${index}`] = `Procurement method is required for entry ${index + 1}`;
          }
          if (entry.participation_count < 0) {
            newErrors[`procurement_experience_participation_${index}`] = `Participation count cannot be negative for item ${index + 1}`;
          }
          if (entry.contracts_won < 0) {
            newErrors[`procurement_experience_contracts_${index}`] = `Contracts won cannot be negative for item ${index + 1}`;
          }
          if (entry.successful_implementations < 0) {
            newErrors[`procurement_experience_success_${index}`] = `Successful implementations cannot be negative for item ${index + 1}`;
          }
        });
      }
    }

    if (step === 3) {
      if (!formData.primaryContact?.name.trim()) {
        newErrors.primaryContactName = "Primary contact name is required";
      }
      if (!formData.primaryContact?.designation.trim()) {
        newErrors.primaryContactDesignation = "Primary contact designation is required";
      }
      if (!formData.primaryContact?.email.trim()) {
        newErrors.primaryContactEmail = "Primary contact email is required";
      }
    }

    if (step === 4) {
      const secFileExists = formData.files.sec?.file;
      const cdaFileExists = formData.files.cda?.file;
    
      if (!secFileExists && !cdaFileExists) {
        newErrors.sec = "Please upload either a Securities and Exchange Commission (SEC) or a Cooperative Development Authority (CDA) document.";
        newErrors.cda = "Please upload either a Securities and Exchange Commission (SEC) or a Cooperative Development Authority (CDA) document.";
      }
    
      Object.keys(formData.files).forEach((fileKey) => {
        if (formData.files[fileKey]?.file) {
          console.log(`File ${fileKey} exists`);
        } else {
          newErrors[fileKey] = `Please upload a ${fileKey}`;
        }
      });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data">
      {step === 1 && <BasicInfoStep formData={formData} setFormData={setFormData} errors={errors} nextStep={nextStep} />}
      {step === 2 && <OperationStep formData={formData} setFormData={setFormData} errors={errors} nextStep={nextStep} prevStep={prevStep} />}
      {step === 3 && <ContactStep formData={formData} setFormData={setFormData} errors={errors} nextStep={nextStep} prevStep={prevStep} />}
      {step === 4 && <FileUploadStep formData={formData} setFormData={setFormData} errors={errors} prevStep={prevStep} handleSubmit={handleSubmit} loading={loading} />}
    </form>
  );
};

export default RegistrationForm;
