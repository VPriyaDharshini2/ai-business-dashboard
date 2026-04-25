import matplotlib
matplotlib.use('Agg') # Server-side rendering
import matplotlib.pyplot as plt
from fpdf import FPDF
import os

def generate_forecast_pdf(historical_data, forecast_data, insights_text):
    # Plotting Sequence
    plt.style.use('dark_background')
    fig, ax = plt.subplots(figsize=(8, 4))
    
    x_hist = list(range(len(historical_data)))
    ax.plot(x_hist, historical_data, color='#4F46E5', linewidth=2.5, label='Historical Superstore Base')
    
    x_fore = list(range(len(historical_data)-1, len(historical_data) + len(forecast_data)))
    y_fore = [historical_data[-1]] + forecast_data
    ax.plot(x_fore, y_fore, color='#00FFFF', linestyle='dashed', linewidth=2.5, label='LSTM Deep Learning Forecast')
    
    ax.set_title("Neural Network Trajectory Projection", color='white', pad=15)
    ax.legend(facecolor='#0A192F', edgecolor='none', labelcolor='white')
    ax.grid(color='#4F46E5', linestyle=':', alpha=0.3)
    
    # Hide spines
    for spine in ax.spines.values():
        spine.set_visible(False)
        
    img_path = "temp_plot.png"
    plt.savefig(img_path, format='png', dpi=300, bbox_inches='tight', transparent=True)
    plt.close()
    
    # PDF Assembly Framework
    pdf = FPDF()
    pdf.add_page()
    
    # Enforce Space Background
    pdf.set_fill_color(10, 25, 47)
    pdf.rect(0, 0, 210, 297, 'F')
    
    # Branding Header
    pdf.set_font('helvetica', 'B', 22)
    pdf.set_text_color(255, 255, 255)
    pdf.cell(0, 20, "NexusDL Enterprise Report", align='C', new_x="LMARGIN", new_y="NEXT")
    
    # Glowing Subtitle
    pdf.set_font('helvetica', 'I', 11)
    pdf.set_text_color(0, 255, 255)
    pdf.cell(0, 10, "Automated Time-Series Deep Learning Core (Stacked LSTM)", align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(10)
    
    # Embed Matplotlib Buffer
    pdf.image(img_path, x=25, w=160)
    pdf.ln(10)
    
    # Render Temporal Text
    pdf.set_font('helvetica', '', 12)
    pdf.set_text_color(200, 200, 255)
    pdf.multi_cell(0, 8, txt=insights_text)
    
    pdf_path = "export.pdf"
    pdf.output(pdf_path)
    
    if os.path.exists(img_path):
        os.remove(img_path)
    
    return pdf_path
