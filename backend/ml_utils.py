import torch
from torch.utils.data import Dataset

class SequenceDataset(Dataset):
    """
    Transforms flat metric arrays into 3D tensors using a sliding window approach.
    """
    def __init__(self, data, seq_length=10):
        self.seq_length = seq_length
        # Ensure minimum length by padding with the first element if necessary
        if len(data) < self.seq_length:
            pad_size = self.seq_length - len(data) + 1
            padded_data = [data[0]] * pad_size + list(data)
            self.data = padded_data
        else:
            self.data = list(data)

    def __len__(self):
        return max(0, len(self.data) - self.seq_length)

    def __getitem__(self, idx):
        # Extract the sequence and the label
        sequence = self.data[idx : idx + self.seq_length]
        target = self.data[idx + self.seq_length]

        # Convert to tensors
        # shape format: [sequence_length, features] since batch_first=True will be used
        x_tensor = torch.tensor(sequence, dtype=torch.float32).unsqueeze(-1)
        y_tensor = torch.tensor(target, dtype=torch.float32).unsqueeze(-1)
        
        return x_tensor, y_tensor
