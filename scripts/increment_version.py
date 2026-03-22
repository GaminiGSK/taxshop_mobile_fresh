import yaml
import sys

def increment_version():
    with open('pubspec.yaml', 'r') as f:
        config = yaml.safe_load(f)

    version = config['version']
    version_name, version_code = version.split('+')
    
    # Increment version code
    new_code = int(version_code) + 1
    
    # Increment version name (patch)
    parts = version_name.split('.')
    parts[-1] = str(int(parts[-1]) + 1)
    new_name = '.'.join(parts)
    
    new_version = f"{new_name}+{new_code}"
    config['version'] = new_version
    
    with open('pubspec.yaml', 'w') as f:
        yaml.dump(config, f, default_flow_style=False)
    
    print(f"Version updated to: {new_version}")

if __name__ == "__main__":
    increment_version()
