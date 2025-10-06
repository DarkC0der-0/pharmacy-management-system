import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Fetch compliance data (similar to the compliance API endpoint)
    const complianceItems = [
      {
        id: "dea-registration",
        title: "DEA Registration",
        description: "Drug Enforcement Administration registration for controlled substances",
        status: "compliant" as const,
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "state-license",
        title: "State Pharmacy License",
        description: "Valid state pharmacy operating license",
        status: "compliant" as const,
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "controlled-substances",
        title: "Controlled Substances Inventory",
        description: "Proper tracking and reporting of controlled substances",
        status: "warning" as const,
        lastChecked: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 75,
      },
      {
        id: "expired-medications",
        title: "Expired Medication Disposal",
        description: "Proper disposal of expired medications according to regulations",
        status: "critical" as const,
        lastChecked: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 25,
      },
      {
        id: "hipaa-compliance",
        title: "HIPAA Compliance",
        description: "Patient privacy and data protection compliance",
        status: "compliant" as const,
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "temperature-monitoring",
        title: "Temperature Monitoring",
        description: "Proper storage temperature monitoring for medications",
        status: "warning" as const,
        lastChecked: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 80,
      },
    ];

    // Create a simple HTML report
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pharmacy Compliance Report</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 40px;
            line-height: 1.6;
          }
          h1, h2 {
            color: #333;
          }
          h1 {
            text-align: center;
            margin-bottom: 10px;
          }
          .date {
            text-align: center;
            color: #666;
            margin-bottom: 30px;
          }
          .summary {
            background-color: #f5f5f5;
            padding: 20px;
            border-radius: 5px;
            margin-bottom: 30px;
          }
          .critical {
            background-color: #ffebee;
            padding: 20px;
            border-radius: 5px;
            margin-bottom: 30px;
            border-left: 5px solid #f44336;
          }
          .critical h2 {
            color: #d32f2f;
          }
          .item {
            border: 1px solid #ddd;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 5px;
          }
          .item.compliant {
            border-left: 5px solid #4caf50;
          }
          .item.warning {
            border-left: 5px solid #ff9800;
          }
          .item.critical {
            border-left: 5px solid #f44336;
          }
          .item-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
          }
          .item-title {
            font-weight: bold;
            font-size: 18px;
          }
          .status {
            padding: 3px 10px;
            border-radius: 15px;
            color: white;
            font-weight: bold;
          }
          .status.compliant {
            background-color: #4caf50;
          }
          .status.warning {
            background-color: #ff9800;
          }
          .status.critical {
            background-color: #f44336;
          }
          .progress-container {
            width: 100%;
            background-color: #e0e0e0;
            border-radius: 5px;
            margin: 10px 0;
          }
          .progress-bar {
            height: 10px;
            border-radius: 5px;
          }
          .progress-bar.compliant {
            background-color: #4caf50;
          }
          .progress-bar.warning {
            background-color: #ff9800;
          }
          .progress-bar.critical {
            background-color: #f44336;
          }
          .dates {
            display: flex;
            justify-content: space-between;
            color: #666;
            font-size: 14px;
          }
          .recommendations {
            background-color: #e8f5e9;
            padding: 20px;
            border-radius: 5px;
            margin-top: 30px;
          }
          .recommendations ul {
            margin-top: 10px;
          }
          .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <h1>Pharmacy Compliance Report</h1>
        <div class="date">Generated on: ${new Date().toLocaleDateString()}</div>
        
        <div class="summary">
          <h2>Compliance Summary</h2>
          <p>
            <strong>Overall Compliance Score:</strong> 
            ${Math.round((complianceItems.filter(item => item.status === "compliant").length / complianceItems.length) * 100)}%
          </p>
          <p>
            <strong>Compliant Items:</strong> 
            ${complianceItems.filter(item => item.status === "compliant").length} of ${complianceItems.length}
          </p>
        </div>
        
        ${complianceItems.some(item => item.status === "critical") ? `
        <div class="critical">
          <h2>Critical Issues Requiring Immediate Attention</h2>
          ${complianceItems
            .filter(item => item.status === "critical")
            .map(item => `
              <p><strong>${item.title}</strong>: ${item.description}</p>
              <p>Last Checked: ${new Date(item.lastChecked).toLocaleDateString()} | 
                 Due Date: ${new Date(item.nextDue).toLocaleDateString()} | 
                 Progress: ${item.progress}%</p>
            `).join('')}
        </div>
        ` : ''}
        
        <h2>Detailed Compliance Status</h2>
        ${complianceItems.map(item => `
          <div class="item ${item.status}">
            <div class="item-header">
              <div class="item-title">${item.title}</div>
              <div class="status ${item.status}">${item.status.toUpperCase()}</div>
            </div>
            <p>${item.description}</p>
            <div class="progress-container">
              <div class="progress-bar ${item.status}" style="width: ${item.progress}%"></div>
            </div>
            <div class="dates">
              <div>Last Checked: ${new Date(item.lastChecked).toLocaleDateString()}</div>
              <div>Next Due: ${new Date(item.nextDue).toLocaleDateString()}</div>
            </div>
          </div>
        `).join('')}
        
        <div class="recommendations">
          <h2>Recommendations</h2>
          <ul>
            <li>Address all critical compliance issues immediately.</li>
            <li>Schedule regular compliance reviews for warning items.</li>
            <li>Maintain documentation for all compliance-related activities.</li>
            <li>Ensure staff training on compliance procedures is up to date.</li>
          </ul>
        </div>
        
        <div class="footer">
          Pharmacy Management System - Compliance Report - ${new Date().toISOString().split('T')[0]}
        </div>
      </body>
      </html>
    `;

    // Return the HTML as a response
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `inline; filename="compliance-report-${new Date().toISOString().split("T")[0]}.html"`,
      },
    });
  } catch (error) {
    console.error("Error generating compliance report:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
