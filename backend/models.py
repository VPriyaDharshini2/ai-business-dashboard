import torch
import torch.nn as nn

class BusinessLSTM(nn.Module):
    """
    LSTM Neural Architecture for capturing non-linear business cycles.
    """
    def __init__(self, input_size=1, hidden_size=64, num_layers=2):
        super(BusinessLSTM, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        # LSTM layer implements: h_t = tanh(W_hh * h_{t-1} + W_xh * x_t + b_h)
        self.lstm = nn.LSTM(
            input_size=input_size, 
            hidden_size=hidden_size, 
            num_layers=num_layers, 
            batch_first=True
        )
        
        # Output layer
        self.linear = nn.Linear(hidden_size, 1)

    def forward(self, x):
        # x shape: (batch_size, sequence_length, input_size)
        lstm_out, (hn, cn) = self.lstm(x)
        
        # Extract the output from the last time step
        last_timestep_out = lstm_out[:, -1, :]
        
        # Map to final prediction
        prediction = self.linear(last_timestep_out)
        return prediction
