import pandas as pd
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from models import BusinessLSTM
import os

def create_sequences(data, seq_length):
    xs = []
    ys = []
    for i in range(len(data)-seq_length):
        x = data[i:(i+seq_length)]
        y = data[i+seq_length]
        xs.append(x)
        ys.append(y)
    return np.array(xs), np.array(ys)

def train_model():
    print("Loading Superstore dataset (train.csv)...")
    if not os.path.exists("train.csv"):
        print("train.csv not found! Generating dummy superstore data for training pipeline.")
        dates = pd.date_range(start="2020-01-01", periods=365, freq="D")
        sales = np.random.normal(500, 50, len(dates)) + np.sin(np.arange(len(dates)) / 10) * 100
        df = pd.DataFrame({"Order Date": dates, "Sales": sales})
        df.to_csv("train.csv", index=False)
        
    df = pd.read_csv("train.csv")
    df['Order Date'] = pd.to_datetime(df['Order Date'])
    df = df.groupby('Order Date').sum(numeric_only=True).reset_index()
    sales = df['Sales'].values
    
    # Normalize for LSTM memory
    max_val = np.max(sales)
    min_val = np.min(sales)
    np.save("scaler_bounds.npy", np.array([min_val, max_val]))
    scaled_sales = (sales - min_val) / (max_val - min_val)
    
    seq_length = 10
    X, y = create_sequences(scaled_sales, seq_length)
    
    X_tensor = torch.tensor(X, dtype=torch.float32).view(-1, seq_length, 1)
    y_tensor = torch.tensor(y, dtype=torch.float32).view(-1, 1)
    
    model = BusinessLSTM(input_size=1, hidden_size=64, num_layers=2)
    criterion = nn.MSELoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    
    print("Starting Training Sequence...")
    epochs = 50
    for epoch in range(epochs):
        model.train()
        optimizer.zero_grad()
        out = model(X_tensor)
        loss = criterion(out, y_tensor)
        loss.backward()
        optimizer.step()
        
        if (epoch+1) % 10 == 0:
            print(f"Epoch: {epoch+1}/{epochs}, Loss: {loss.item():.5f}")
            
    torch.save(model.state_dict(), "model_state.pth")
    print("Training finished! Weights strictly locked and flushed to model_state.pth.")

if __name__ == "__main__":
    train_model()
