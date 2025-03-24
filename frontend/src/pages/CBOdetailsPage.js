import React from "react";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const CBOdetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cbo, setCBO] = useState(null);
  const [error, setError] = useState(null);
  const [expandedFiles, setExpandedFiles] = useState({});

  useEffect(() => {
    const fetchCBO = async () => {
      try {
        const response = await fetch(`/api/cbos/${id}`);
        if (!response.ok) throw new Error("Failed to fetch CBO");
  
        const json = await response.json();
        console.log("🔹 CBO Data:", json); // Log after fetching
  
        setCBO(json);
      } catch (error) {
        console.error("❌ Error fetching CBO:", error.message);
        setError(error.message);
      }
    };
  
    fetchCBO();
  }, [id]);

  // Toggle expanded state for file details
  const toggleFileDetails = (fileKey) => {
    setExpandedFiles(prev => ({
      ...prev,
      [fileKey]: !prev[fileKey]
    }));
  };

  if (error) return <p className="error-text">Error: {error}</p>;
  if (!cbo) return <p className="loading-text">Loading CBO details...</p>;

  const numberOfMembers = cbo.operationDetails?.number_of_members || { male: 0, female: 0 };
  const totalMembers = (numberOfMembers.male || 0) + (numberOfMembers.female || 0);
  // ✅ File Labels for Display
  const fileLabels = {
    rctResolution: "RCT Resolution",
    dti: "Department of Trade and Industry (DTI)",
    sec: "Securities and Exchange Commission (SEC)",
    cda: "Cooperative Development Authority (CDA)",
    csoNpoNgoPo: (
      <>
        Civil Society Organization (CSO) <br />
        Non-Government Organization (NGO) <br />
        People's Organization (PO)
      </>
    ),
    doleRule1020: "Department of Labor and Employment (DOLE) Registration under Rule 1020",
    bankBook: "Bank Book/Books of Account",
    auditedFinancialStatement: "Updated / Audited Financial Statement",
    latestITR: "Latest Income Tax Return (ITR)",
    salesInvoice: "Sales Invoice",
    businessPermit: "Business Permit (Mayor's Permit)",
    ffeDis: "Farmers and Fisherfolk Enterprise Development Information System (FFEDIS)",
    birRegistration: "BIR Registration",
    philGeps: "Philippine Government Electronic Procurement (PhilGEPS)",
    rsbsa: "Registry System for Basic Sectors in Agriculture (RSBSA)",
    fishAr: "Fisherfolk Registration (FISH-AR)",
    fda: "Food and Drug Administration (FDA)",
    agrarianReformBeneficiaries: "Agrarian Reform Beneficiaries Organizations",
    farmersAssociation: "Farmer's Association",
    irrigatorsAssociation: "Irrigators Association",
    laborUnionsWorkersAssoc: "Labor Unions and Workers' Association",
    slpa: "Sustainable Livelihood Program Associations",
  };

  // ✅ Subfield Labels
  const subFieldLabels = {
    territorialScope: "Territorial Scope",
    dateOfIssuance: "Date of Issuance",
    dateOfValidity: "Date of Validity",
    typeOfRegistration: "Type of Registration",
    registryNo: "Registry Number",
    typeOfCooperative: "Type of Cooperative",
    agencyIssuer: "Agency Issuer",
    year: "Year",
  };
  return (
    <div className="cbo-details-page">
      <div className="cbo-document">
        <h1 className="cbo-title">{cbo.name}</h1>
        <h2>Basic Information</h2>
        <p><strong>Name:</strong> {cbo.name}</p>
        <p><strong>Shortname:</strong> {cbo.shortname}</p>
        <p><strong>Address:</strong> {cbo.address}</p>
        <p><strong>CBO Representation:</strong> {cbo.representation}</p>
        <p><strong>Short Description:</strong> {cbo.description || "N/A"}</p>

        <h2>Operations</h2>
        <p><strong>Organization Registration:</strong> 
          {cbo.operationDetails?.organization_registration === "Others"
            ? cbo.operationDetails?.other_organization_registration || "N/A"
            : cbo.operationDetails?.organization_registration || "N/A"}
        </p>
        <p>
          <strong>Date Established:</strong> {cbo.operationDetails?.date_established 
            ? new Date(cbo.operationDetails.date_established).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }) 
            : "N/A"}
        </p>
        <p><strong>Philippine Statistical Industry Classification:</strong> {cbo.operationDetails?.psic || "N/A"}</p>
        <p><strong>Target Members:</strong> {cbo.operationDetails?.target_members || "N/A"}</p>
        <p><strong>Area / Scope of Production:</strong> {cbo.operationDetails?.production_scope || "N/A"}</p>
        <p><strong>Area / Scope of Sales:</strong> {cbo.operationDetails?.sales_scope || "N/A"}</p>
        <p><strong>Sponsor Agency:</strong> {cbo.operationDetails?.sponsor_agency || "N/A"}</p>
        <p><strong>Other Sponsor Agency:</strong> {cbo.operationDetails?.other_sponsor_agency || "N/A"}</p>
        
        <div className="table-container">
        <table className="styled-table">
          <thead>
            <tr>
              <th colSpan="2" style={{ textAlign: "center", padding: "5px" }}>
                Number of Members
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ textAlign: "left", padding: "5px" }}><strong style={{ marginLeft: "10px"}}>Male:</strong></td>
              <td>{numberOfMembers.male}</td>
            </tr>
            <tr>
              <td style={{ textAlign: "left", padding: "5px" }}><strong style={{ marginLeft: "10px"}}>Female:</strong></td>
              <td >{numberOfMembers.female}</td>
            </tr>
            <tr>
              <td style={{ textAlign: "left", padding: "5px" }}><strong style={{ marginLeft: "10px"}}>Total Members:</strong></td>
              <td>{totalMembers}</td>
            </tr>
          </tbody>
        </table>
      </div>
        
      <h3 style={{ textAlign: "center" }}>Annual Production</h3>
        {cbo.operationDetails?.annual_production?.length > 0 ? (
          <div className="table-container">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Unit</th>
                  <th>Market Value (PHP)</th>
                  <th>Total Value (PHP)</th> {/* Added Total Value column */}
                </tr>
              </thead>
              <tbody>
                {cbo.operationDetails.annual_production.map((item, index) => (
                  <tr key={index}>
                    <td>{item.product}</td>
                    <td>{item.type}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unit}</td>
                    <td>
                      {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(item.market_value || 0)}
                    </td>
                    <td>
                      {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
                        (item.quantity || 0) * (item.market_value || 0)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No production data available.</p>
        )}


      <div className="table-container">
        <table className="styled-table">
          <thead>
            <tr>
              <th colSpan="2" style={{ textAlign: "center", padding: "5px" }}>
                Financial Overview
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ textAlign: "left", padding: "5px" }}><strong>Total Assets:</strong></td>
              <td style={{ textAlign: "left", padding: "5px" }}>
                {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
                  cbo.operationDetails?.annual_production.reduce(
                    (sum, item) => sum + (item.quantity || 0) * (item.market_value || 0),
                    0
                  ) || 0
                )}
              </td>
            </tr>
            <tr>
              <td style={{ textAlign: "left", padding: "5px" }}><strong>Total Liabilities:</strong></td>
              <td style={{ textAlign: "left", padding: "5px" }}>
                {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
                  cbo.operationDetails?.total_liabilities || 0
                )}
              </td>
            </tr>
            <tr>
              <td style={{ textAlign: "left", padding: "5px" }}><strong>Annual Gross Income:</strong></td>
              <td style={{ textAlign: "left", padding: "5px" }}>
                {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
                  cbo.operationDetails?.annual_gross_income || 0
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>


      <h3 style={{ textAlign: "center", margin: "5px auto" }}>Procurement Experience</h3>
        {cbo.operationDetails?.procurement_experience?.length > 0 ? (
          <div className="table-container">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Participation</th>
                  <th>Contracts Won</th>
                  <th>Successful Implementations</th>
                </tr>
              </thead>
              <tbody>
                {cbo.operationDetails.procurement_experience.map((exp, index) => (
                  <tr key={index}>
                    <td>{exp.method}</td>
                    <td>{exp.participation_count}</td>
                    <td>{exp.contracts_won}</td>
                    <td>{exp.successful_implementations}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No procurement experience data available.</p>
        )}

        <h2>Contact Information</h2>
        <h3>Primary Contact Person</h3>
        <p><strong>Complete Name:</strong> {cbo.primaryContact?.name || "N/A"}</p>
        <p><strong>Designation:</strong> {cbo.primaryContact?.designation || "N/A"}</p>
        <p><strong>Email:</strong> {cbo.primaryContact?.email || "N/A"}</p>
        <p><strong>Telephone Number:</strong> {cbo.primaryContact?.telephone || "N/A"}</p>
        <p><strong>Mobile Number:</strong> {cbo.primaryContact?.mobile || "N/A"}</p>

        <h3>Secondary Contact Person</h3>
        <p><strong>Complete Name:</strong> {cbo.secondaryContact?.name || "N/A"}</p>
        <p><strong>Designation:</strong> {cbo.secondaryContact?.designation || "N/A"}</p>
        <p><strong>Email:</strong> {cbo.secondaryContact?.email || "N/A"}</p>
        <p><strong>Telephone Number:</strong> {cbo.secondaryContact?.telephone || "N/A"}</p>
        <p><strong>Mobile Number:</strong> {cbo.secondaryContact?.mobile || "N/A"}</p>
        
        <h2>Legal Documents</h2>
        {cbo?.files && Object.keys(cbo.files).length > 0 ? (
          <div className="table-container">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>File</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(cbo.files)
                  .filter(([_, fileData]) => fileData?.file)
                  .map(([fileKey, fileData]) => (
                    <React.Fragment key={fileKey}>
                      <tr>
                        <td style={{ color: "#10561A", fontWeight: "600" }}>
                          {fileLabels[fileKey] || fileKey}
                        </td>
                        <td>
                          <div className="file-cell">
                            <a
                              href={`http://localhost:4000/uploads/${fileData.file}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {fileData.file.replace(/^\d+-/, "")}
                            </a>
                            {Object.keys(fileData).length > 1 && (
                              <button 
                                className="toggle-details-btn"
                                onClick={() => toggleFileDetails(fileKey)}
                              >
                                {expandedFiles[fileKey] ? '▲' : '▼'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedFiles[fileKey] && Object.keys(fileData).length > 1 && (
                        <tr className="details-row">
                          <td colSpan="2">
                            <table className="nested-table">
                              <tbody>
                                {Object.entries(fileData)
                                  .filter(([subField]) => subField !== "file")
                                  .map(([subField, value]) => (
                                    <tr key={subField}>
                                      <td className="subfield-label">
                                        {subFieldLabels[subField] || subField}:
                                      </td>
                                      <td className="subfield-value">
                                        {subField.includes("date") && value 
                                          ? new Date(value).toLocaleDateString()
                                          : value}
                                      </td>
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No legal documents uploaded.</p>
        )}

        <button className="back-button" onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default CBOdetailsPage;